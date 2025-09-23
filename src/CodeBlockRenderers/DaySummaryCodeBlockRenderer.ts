import { isEmpty, groupBy } from "lodash";
import { DateTime } from "luxon";
import { MarkdownRenderChild, TFile, MarkdownRenderer, Events } from "obsidian";
import { getAPI, DataObject } from "obsidian-dataview";
import { EVENTS } from "src/Constants";
import ArrayHelpers from "src/Helpers/ArrayHelpers";
import ProjectVaultToolsPlugin from "src/main";
import Task from "./Models/Task";

export default class DaySummaryCodeBlockRenderer extends MarkdownRenderChild {
    #renderContainer: HTMLElement;
    #sourcePath: string;
    #plugin: ProjectVaultToolsPlugin;

    public constructor(renderContainer: HTMLElement, sourcePath: string, plugin: ProjectVaultToolsPlugin) {
        super(renderContainer);
        this.#renderContainer = renderContainer;
        this.#sourcePath = sourcePath;
        this.#plugin = plugin;
    }

    public onload(): void {
        this.#renderDaySummary();

        this.registerEvent(
            (this.#plugin.app.metadataCache as Events).on(EVENTS.DATAVIEW.METADATA_CHANGE, () => {
                this.#renderDaySummary();
            })
        );
        this.registerEvent(
            (this.#plugin.app.vault as Events).on(EVENTS.PROJECT_VAULT_TOOLS.SETTINGS_UPDATED, () => {
                this.#renderDaySummary();
            })
        );
        this.registerEvent(
            (this.#plugin.app.vault as Events).on(EVENTS.VAULT.RENAME, (file: TFile, oldPath) => {
                if (this.#sourcePath === oldPath) {
                    this.#sourcePath = file.path;
                    this.#renderDaySummary();
                }
            })
        );
    }

    #renderDaySummary(): void {
        this.#renderContainer.empty();

        const dataviewApi = getAPI() ?? null;
        if (dataviewApi === null) {
            this.#renderCodeBlock("The Dataview plugin is not installed or is disabled.");
            return;
        }

        const file = this.#plugin.app.vault.getAbstractFileByPath(this.#sourcePath) as TFile;
        if (file === null) {
            this.#renderCodeBlock(`The file at path ${this.#sourcePath} was not found.`);
            return;
        }

        const date = DateTime.fromISO(file.basename);
        if (!date.isValid) {
            this.#renderCodeBlock("The file name is not a valid date string. It should follow the format YYYY-MM-DD.");
            return;
        }

        const pathToExcludeFromSummary = this.#plugin.settings.pathToExcludeFromSummary;
        const tasks: Task[] = dataviewApi.pages(isEmpty(pathToExcludeFromSummary) ? "" : `-"${pathToExcludeFromSummary}"`).file
            .where((file: DataObject) =>
                file.tasks.some((task: DataObject) =>
                    task.header.subpath === this.#plugin.settings.tasksHeadingName &&
                    task.fullyCompleted &&
                    task.scheduled !== null &&
                    task.scheduled?.equals(date)))
            .map((file: DataObject) => new Task(file.folder, file.name, file.frontmatter.project));

        if (this.#plugin.settings.groupByProject) {
            const projectTasks = groupBy(tasks, "project");
            ArrayHelpers.getSortedArray(Object.keys(projectTasks)).forEach(project => {
                this.#renderMarkdown(`#### ${project}`);
                this.#renderTasks(projectTasks[project]);
            });
        } else {
            this.#renderTasks(tasks);
        }
    }

    #renderTasks(tasks: Task[]): void {
        const htmlElements: string[] = [];
        const folderTasks = groupBy(tasks, "folder");

        ArrayHelpers.getSortedArray(Object.keys(folderTasks)).forEach((folder, folderIndex, folders) => {
            const isLastFolder = folderIndex === folders.length - 1;
            htmlElements.push(`${folder}:`);
            htmlElements.push("\n");

            const taskNames = folderTasks[folder].map(task => task.name);
            ArrayHelpers.getSortedArray(taskNames).forEach((taskName, taskNameIndex, taskNames) => {
                const isLastTask = taskNameIndex === taskNames.length - 1;
                htmlElements.push(`- ${taskName}`);

                if (!isLastFolder || !isLastTask) {
                    htmlElements.push("\n");
                }
            });

            if (!isLastFolder) {
                htmlElements.push("\n");
            }
        });

        this.#renderCodeBlock(htmlElements.join(""));
    }

    #renderCodeBlock(content: string): void {
        this.#renderMarkdown(`\`\`\`\n${content}\n\`\`\``);
    }

    #renderMarkdown(content: string): void {
        MarkdownRenderer.render(this.#plugin.app, content, this.#renderContainer, this.#sourcePath, this);
    }
}