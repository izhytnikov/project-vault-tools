export default class Task {
    public folder: string;
    public name: string;
    public project: string;

    public constructor(folder: string, name: string, project: string) {
        this.folder = folder;
        this.name = name;
        this.project = project ?? 'No project';
    }
} 