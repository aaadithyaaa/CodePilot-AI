import { useState } from 'react';
import { ChevronRight, Folder, File } from 'lucide-react';

function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 1);
  const isFolder = node.type === 'folder';

  return (
    <div>
      <div
        onClick={() => isFolder && setOpen(!open)}
        className={`flex items-center gap-1.5 py-1 px-2 rounded-md text-[13px] ${
          isFolder ? 'cursor-pointer hover:bg-canvas' : ''
        }`}
        style={{ paddingLeft: depth * 16 + 8 }}
      >
        {isFolder ? (
          <>
            <ChevronRight
              size={13}
              className={`text-subtle transition-transform ${open ? 'rotate-90' : ''}`}
            />
            <Folder size={14} className="text-accent" />
            <span className="text-ink font-medium">{node.name}</span>
            <span className="text-subtle text-[11px] ml-1">
              {node.children?.length ?? 0}
            </span>
          </>
        ) : (
          <>
            <span className="w-[13px]" />
            <File size={13} className="text-subtle" />
            <span className="text-muted mono text-[12.5px]">{node.name}</span>
          </>
        )}
      </div>
      {isFolder && open && node.children?.map((child, i) => (
        <TreeNode key={`${child.name}-${i}`} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function FolderTree({ tree }) {
  if (!tree) return <p className="text-sm text-muted">No structure data available.</p>;
  return (
    <div className="border border-line rounded-xl bg-paper p-2 max-h-[520px] overflow-y-auto">
      <TreeNode node={tree} depth={0} />
    </div>
  );
}
