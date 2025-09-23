export default class ArrayHelpers {
    public static getSortedArray(array: Array<string>) {
        return array.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    }
}