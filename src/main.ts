import { App, MarkdownRenderChild, MarkdownRenderer, Plugin, PluginSettingTab, Setting, TFile } from 'obsidian';
import { getAPI } from 'obsidian-dataview';
import { DateTime } from 'luxon';
import { groupBy, isEmpty } from "lodash";

interface ProjectVaultToolsSettings {
	tasksHeadingName: string;
	pathToExcludeFromSummary: string;
	groupByProject: boolean;
}

const DEFAULT_SETTINGS: ProjectVaultToolsSettings = {
	tasksHeadingName: 'To-Do',
	pathToExcludeFromSummary: 'Tasks/Uncategorized',
	groupByProject: false
}

export default class ProjectVaultToolsPlugin extends Plugin {
	settings: ProjectVaultToolsSettings;

	async onload() {
		await this.loadSettings();


		this.registerMarkdownCodeBlockProcessor('pvt-day-summary', (source, el, ctx) => {
			ctx.addChild(new FileNameRenderer(el, ctx.sourcePath, this));
		});

		this.addSettingTab(new ProjectVaultToolsSettingTab(this.app, this));
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		this.app.vault.trigger('hello');
	}
}

class FileNameRenderer extends MarkdownRenderChild {
	el: HTMLElement;
	sourcePath: string;
	plugin: ProjectVaultToolsPlugin;

	constructor(el: HTMLElement, sourcePath: string, plugin: ProjectVaultToolsPlugin) {
		super(el);
		this.el = el;
		this.sourcePath = sourcePath;
		this.plugin = plugin;
	}

	onload() {
		this.render();

		// listen for file rename/move
		this.registerEvent(
			this.plugin.app.vault.on("rename", (file, oldPath) => {
				if (this.sourcePath === oldPath) {
					this.sourcePath = file.path;
					this.render();
				}
			})
		);
		this.registerEvent(
			this.plugin.app.vault.on("hello", () => {
				this.render();
			})
		);
		this.registerEvent(
			this.plugin.app.metadataCache.on("dataview:metadata-change", () => {
				this.render();
			})
		);
	}

	render() {
		this.el.empty();

		const dataviewApi = getAPI() ?? null;
		if (dataviewApi === null) {
			this.renderCodeBlock('No DV');
			return;
		}

		const file = this.plugin.app.vault.getAbstractFileByPath(this.sourcePath) as TFile;
		if (file === null) {
			this.renderCodeBlock('Cant find file with path ' + this.sourcePath);
			return;
		}

		const date = DateTime.fromISO(file.basename);
		if (!date.isValid) {
			this.renderCodeBlock('Filename is not date');
			return;
		}


		const pathToExcludeFromSummary = this.plugin.settings.pathToExcludeFromSummary;
		const a = dataviewApi.pages(isEmpty(pathToExcludeFromSummary) ? '' : `-"${pathToExcludeFromSummary}"`).file
			.where(file => file.tasks.some(task => task.header.subpath === this.plugin.settings.tasksHeadingName && task.fullyCompleted && task.scheduled !== null && task.scheduled?.equals(date)))
			.map(file => ({
				folder: file.folder,
				name: file.name,
				project: file.frontmatter.project ?? 'No project'
			}));


		if (this.plugin.settings.groupByProject) {
			const groupedByProject = groupBy(a, 'project');
			const sortetGroups = Object.keys(groupedByProject).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

			sortetGroups.forEach((project, projectIndex) => {
				this.renderMarkdown(`#### ${project}`);
				this.renderFolders(groupedByProject[project]);
			});
		} else {
			this.renderFolders(a);
		}
	}

	renderFolders(arr: any[]) {
		const htmlElements: string[] = [];
		const groupedByFolder = groupBy(arr, 'folder');

		const sortetGroupsFolder = Object.keys(groupedByFolder).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

		sortetGroupsFolder.forEach((folder, folderIndex) => {
			const isLastFolder = folderIndex === sortetGroupsFolder.length - 1;
			htmlElements.push(`${folder}:`);
			htmlElements.push('\n');

			const tasks = groupedByFolder[folder].map(task => task.name);
			const sortedtasks = Object.values(tasks).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

			sortedtasks.forEach((tasksort, taskIndex) => {
				const isLastTask = taskIndex === sortedtasks.length - 1;
				htmlElements.push(`- ${tasksort}`);

				if (!isLastFolder || !isLastTask) {
					htmlElements.push('\n');
				}
			});

			if (!isLastFolder) {
				htmlElements.push('\n');
			}
		});

		this.renderCodeBlock(htmlElements.join(''));
	}

	renderCodeBlock(content: string) {
		this.renderMarkdown('```\n' + content + '\n```');
	}

	renderMarkdown(content: string) {
		MarkdownRenderer.render(this.plugin.app, content, this.el, this.sourcePath, this);
	}
}

class ProjectVaultToolsSettingTab extends PluginSettingTab {
	plugin: ProjectVaultToolsPlugin;

	constructor(app: App, plugin: ProjectVaultToolsPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();

		new Setting(containerEl).setName('Summary').setHeading();

		new Setting(containerEl)
			.setName('Tasks heading name')
			.setDesc('Set the name of the heading that contains tasks to be included in the summary.')
			.addText(text => text
				.setPlaceholder('Enter the heading name')
				.setValue(this.plugin.settings.tasksHeadingName)
				.onChange(async (value) => {
					this.plugin.settings.tasksHeadingName = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Path to exclude from summary')
			.setDesc('Set the path to the files that contain the tasks to be excluded from the summary.')
			.addText(text => text
				.setPlaceholder('Enter the path')
				.setValue(this.plugin.settings.pathToExcludeFromSummary)
				.onChange(async (value) => {
					this.plugin.settings.pathToExcludeFromSummary = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Group summary by project')
			.setDesc('If enabled, a separate summary code block will be displayed for each project.')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.groupByProject)
				.onChange(async (value) => {
					this.plugin.settings.groupByProject = value;
					await this.plugin.saveSettings();
				})
			);
	}
}