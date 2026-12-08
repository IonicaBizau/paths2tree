"use strict"

class Node {
    constructor (path = "", onNode) {
        this.path = path
        this.name = ''
        this.children = []
        this.onNode = () => onNode && onNode(this)
    }
}

// Based on https://github.com/khtdr/treeify-paths/blob/master/treeify-paths.js
// Thanks!
function fill(node, paths, delimiter, onNode) {
    const cMap = {}

    paths.forEach(file => {
        const parts = file.split(delimiter)

        if (!cMap[parts[0]]) {
            const fullPath = node.path + delimiter + parts[0]
            cMap[parts[0]] = {
                paths: [],
                obj: new Node(fullPath, onNode)
            }
        }

        cMap[parts[0]].obj.name = parts[0]
        if (parts.length !== 1) {
            const dir = parts.shift()
                , rest = parts.join(delimiter)
            cMap[dir].paths.push(rest)
        }
    })

    const keys = Object.keys(cMap)
    keys.sort().forEach(function (key) {
        const child = cMap[key].obj
        child.onNode()
        fill(child, cMap[key].paths, delimiter, onNode)
        node.children.push(child)
    })
    return node
}

/**
 * paths2tree
 * Convert a list of paths into a tree.
 *
 * @name paths2tree
 * @function
 * Each node of the tree is an object containing:
 *
 *  - `path` (String): The full path of the node (prefixed by the delimiter).
 *  - `name` (String): The name of the node (the last path segment).
 *  - `children` (Array): The child nodes, sorted by name.
 *
 * A `TypeError` is thrown if `paths` is not an array of strings, if `delimiter`
 * is not a non-empty string or if `onNode` is provided but it is not a function.
 *
 * @param {Array} paths An array of paths (strings).
 * @param {String} delimiter The delimiter (a non-empty string). Default: `/`.
 * @param {Function} onNode An optional function called when the node is created.
 * @returns {Object} The path tree.
 */
module.exports = function paths2tree (paths = [], delimiter = "/", onNode) {
    if (!Array.isArray(paths)) {
        throw new TypeError("The paths should be an array.")
    }

    paths.forEach((path, index) => {
        if (typeof path !== "string") {
            throw new TypeError(`The path at index ${index} should be a string.`)
        }
    })

    if (typeof delimiter !== "string" || !delimiter.length) {
        throw new TypeError("The delimiter should be a non-empty string.")
    }

    if (onNode !== undefined && onNode !== null && typeof onNode !== "function") {
        throw new TypeError("The onNode argument should be a function.")
    }

    const root = new Node("", onNode)
    root.onNode()
    return fill(root, paths, delimiter, onNode)
}
