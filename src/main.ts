import { Plugin } from "obsidian";
import IProjectVaultToolsSettings from "./Settings/IProjectVaultToolsSettings";
import { CODE_BLOCK_PROCESSORS, DEFAULT_SETTINGS, EVENTS } from "./Constants";
import ProjectVaultToolsSettingTab from "./SettingTabs/ProjectVaultToolsSettingTab";
import DaySummaryCodeBlockRenderer from "./CodeBlockRenderers/DaySummaryCodeBlockRenderer";

export default class ProjectVaultToolsPlugin extends Plugin {
	public settings: IProjectVaultToolsSettings;

	public async onload(): Promise<void> {
		await this.#loadSettings();

		this.registerMarkdownCodeBlockProcessor(CODE_BLOCK_PROCESSORS.DAY_SUMMARY, (source, el, ctx) => {
			ctx.addChild(new DaySummaryCodeBlockRenderer(el, ctx.sourcePath, this));
		});

		this.addSettingTab(new ProjectVaultToolsSettingTab(this));
	}

	public async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.app.vault.trigger(EVENTS.PROJECT_VAULT_TOOLS.SETTINGS_UPDATED);
	}

	async #loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}
}