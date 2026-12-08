"use strict"

const tester = require("tester")
    , paths2tree = require("..")

// Converts the tree into plain objects (drops the internal onNode handlers)
const clean = node => JSON.parse(JSON.stringify(node))

tester.describe("paths2tree", t => {
    t.should("return an empty root by default", () => {
        t.expect(clean(paths2tree())).toEqual({
            path: "",
            name: "",
            children: []
        })
    })

    t.should("convert paths into a sorted tree", () => {
        t.expect(clean(paths2tree([
            "b.txt",
            "a/c.txt",
            "a/b.txt"
        ]))).toEqual({
            path: "",
            name: "",
            children: [{
                path: "/a",
                name: "a",
                children: [{
                    path: "/a/b.txt",
                    name: "b.txt",
                    children: []
                }, {
                    path: "/a/c.txt",
                    name: "c.txt",
                    children: []
                }]
            }, {
                path: "/b.txt",
                name: "b.txt",
                children: []
            }]
        })
    })

    t.should("merge duplicate paths", () => {
        const tree = paths2tree(["a/b", "a/b", "a"])
        t.expect(tree.children.length).toBe(1)
        t.expect(tree.children[0].children.length).toBe(1)
    })

    t.should("support custom (multi-character) delimiters", () => {
        const tree = clean(paths2tree(["a|b", "a|c"], "|"))
        t.expect(tree.children[0].path).toBe("|a")
        t.expect(tree.children[0].children.map(c => c.path)).toEqual(["|a|b", "|a|c"])

        const tree2 = clean(paths2tree(["a::b"], "::"))
        t.expect(tree2.children[0].children[0].path).toBe("::a::b")
        t.expect(tree2.children[0].children[0].name).toBe("b")
    })

    t.should("call onNode once per node, in creation order", () => {
        let i = 0
        const tree = paths2tree(["a", "a|b|c"], "|", node => {
            node.id = ++i
        })
        t.expect(i).toBe(4)
        t.expect(tree.id).toBe(1)
        t.expect(tree.children[0].id).toBe(2)
        t.expect(tree.children[0].children[0].id).toBe(3)
        t.expect(tree.children[0].children[0].children[0].id).toBe(4)
    })

    t.should("call onNode for every node", () => {
        const seen = new Set()
        const tree = paths2tree(["a", "a|b|c"], "|", node => {
            seen.add(node)
        })
        t.expect(seen.has(tree)).toBe(true)
        t.expect(seen.has(tree.children[0])).toBe(true)
        t.expect(seen.has(tree.children[0].children[0])).toBe(true)
        t.expect(seen.has(tree.children[0].children[0].children[0])).toBe(true)
        t.expect(seen.size).toBe(4)
    })

    t.should("throw on invalid paths", () => {
        t.expect(() => paths2tree("a/b")).toThrow(TypeError)
        t.expect(() => paths2tree(null)).toThrow(TypeError)
        t.expect(() => paths2tree(["a", 42])).toThrow(TypeError)
    })

    t.should("throw on invalid delimiters", () => {
        t.expect(() => paths2tree(["a"], "")).toThrow(TypeError)
        t.expect(() => paths2tree(["a"], 1)).toThrow(TypeError)
        t.expect(() => paths2tree(["a"], null)).toThrow(TypeError)
    })

    t.should("throw on invalid onNode handlers", () => {
        t.expect(() => paths2tree(["a"], "/", "foo")).toThrow(TypeError)
        t.expect(() => paths2tree(["a"], "/", null)).toNotThrow()
    })
})
