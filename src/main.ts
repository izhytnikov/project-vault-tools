import { Plugin } from 'obsidian';
import IProjectVaultToolsSettings from './Settings/IProjectVaultToolsSettings';
import { CODE_BLOCK_PROCESSORS, DEFAULT_SETTINGS, EVENTS } from './Constants';
import ProjectVaultToolsSettingTab from './SettingTabs/ProjectVaultToolsSettingTab';
import DaySummaryCodeBlockRenderer from './CodeBlockRenderers/DaySummaryCodeBlockRenderer';

export default class ProjectVaultToolsPlugin extends Plugin {
	settings: IProjectVaultToolsSettings;

	async onload() {
		await this.loadSettings();


		this.registerMarkdownCodeBlockProcessor(CODE_BLOCK_PROCESSORS.DAY_SUMMARY, (source, el, ctx) => {
			ctx.addChild(new DaySummaryCodeBlockRenderer(el, ctx.sourcePath, this));
		});

		this.addSettingTab(new ProjectVaultToolsSettingTab(this.app, this));
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
		this.app.vault.trigger(EVENTS.PROJECT_VAULT_TOOLS.SETTINGS_UPDATED);
	}
}