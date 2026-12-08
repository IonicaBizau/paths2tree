## Documentation

You can see below the API reference of this module.

### `paths2tree(paths, delimiter, onNode)`
Convert a list of paths into a tree.

Each node of the tree is an object containing:

 - `path` (String): The full path of the node (prefixed by the delimiter).
 - `name` (String): The name of the node (the last path segment).
 - `children` (Array): The child nodes, sorted by name.

A `TypeError` is thrown if `paths` is not an array of strings, if `delimiter` is not a non-empty string or if `onNode` is provided but it is not a function.

#### Params
- **Array** `paths`: An array of paths (strings).
- **String** `delimiter`: The delimiter (a non-empty string). Default: `/`.
- **Function** `onNode`: An optional function called when the node is created.

#### Return
- **Object** The path tree.

