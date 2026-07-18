import os


def build_folder_structure(root, ignore_dirs, max_depth=8):
    folder_count = 0

    def walk(path, depth):
        nonlocal folder_count
        name = os.path.basename(path) or path
        node = {"name": name, "type": "folder", "children": []}
        if depth > max_depth:
            return node
        try:
            entries = sorted(os.listdir(path))
        except OSError:
            return node

        for entry in entries:
            if entry in ignore_dirs or entry.startswith('.git'):
                continue
            full = os.path.join(path, entry)
            if os.path.isdir(full):
                folder_count += 1
                node["children"].append(walk(full, depth + 1))
            else:
                node["children"].append({"name": entry, "type": "file"})
        return node

    tree = walk(root, 0)
    tree["name"] = "root"
    return {"tree": tree, "folderCount": folder_count}
