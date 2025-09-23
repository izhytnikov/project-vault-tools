import { PluginSettingTab, Setting } from "obsidian";
import ProjectVaultToolsPlugin from "src/main";

export default class ProjectVaultToolsSettingTab extends PluginSettingTab {
    #plugin: ProjectVaultToolsPlugin;

    public constructor(plugin: ProjectVaultToolsPlugin) {
        super(plugin.app, plugin);
        this.#plugin = plugin;
    }

    public display(): void {
        const { containerEl } = this;

        containerEl.empty();

        new Setting(containerEl)
            .setName("Summary")
            .setHeading();

        new Setting(containerEl)
            .setName("Tasks heading name")
            .setDesc("Set the name of the heading that contains tasks to be included in the summary.")
            .addText(text => text
                .setPlaceholder("Enter the heading name")
                .setValue(this.#plugin.settings.tasksHeadingName)
                .onChange(async (value) => {
                    this.#plugin.settings.tasksHeadingName = value;
                    await this.#plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName("Path to exclude from summary")
            .setDesc("Set the path to the files that contain the tasks to be excluded from the summary.")
            .addText(text => text
                .setPlaceholder("Enter the path")
                .setValue(this.#plugin.settings.pathToExcludeFromSummary)
                .onChange(async (value) => {
                    this.#plugin.settings.pathToExcludeFromSummary = value;
                    await this.#plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName("Group summary by project")
            .setDesc("If enabled, a separate summary code block will be displayed for each project.")
            .addToggle(toggle => toggle
                .setValue(this.#plugin.settings.groupByProject)
                .onChange(async (value) => {
                    this.#plugin.settings.groupByProject = value;
                    await this.#plugin.saveSettings();
                })
            );
    }
}