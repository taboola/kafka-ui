import React from 'react';
import AceEditor, { IAceEditorProps } from 'react-ace';
import Editor from 'components/common/Editor/Editor';

import connectConfigMode from './connectConfigMode';
import * as S from './ConfigEditor.styled';

const LINE_HEIGHT = 20;
const MIN_LINES = 5;
const OPEN_LINES = 30;
// Space for the handle and the Submit button under the editor.
const BOTTOM_SPACE = 88;

// Ace fits its height to the text, between minLines and maxLines.
// It opens with the free height of the window; the handle sets a fixed height.
const ConfigEditor = React.forwardRef<AceEditor | null, IAceEditorProps>(
  ({ minLines = MIN_LINES, ...props }, ref) => {
    const wrapperRef = React.useRef<HTMLDivElement>(null);
    const [openLines, setOpenLines] = React.useState(OPEN_LINES);
    const [draggedLines, setDraggedLines] = React.useState<number>();

    React.useLayoutEffect(() => {
      const top = wrapperRef.current?.getBoundingClientRect().top ?? 0;
      const freeLines = (window.innerHeight - top - BOTTOM_SPACE) / LINE_HEIGHT;
      setOpenLines(Math.max(OPEN_LINES, Math.floor(freeLines)));
    }, []);

    const resizeTo = (height: number) =>
      setDraggedLines(Math.max(MIN_LINES, Math.round(height / LINE_HEIGHT)));

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (
        !wrapperRef.current ||
        !e.currentTarget.hasPointerCapture(e.pointerId)
      )
        return;
      resizeTo(e.clientY - wrapperRef.current.getBoundingClientRect().top);
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
      if (!wrapperRef.current || !['ArrowUp', 'ArrowDown'].includes(e.key))
        return;
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? LINE_HEIGHT : -LINE_HEIGHT;
      resizeTo(wrapperRef.current.clientHeight + step);
    };

    return (
      <>
        <div ref={wrapperRef}>
          <Editor
            {...props}
            ref={ref}
            mode={connectConfigMode}
            minLines={draggedLines ?? minLines}
            maxLines={draggedLines ?? Math.max(openLines, minLines)}
          />
        </div>
        <S.ResizeHandle
          role="slider"
          aria-label="Editor height in lines"
          aria-orientation="vertical"
          aria-valuemin={MIN_LINES}
          aria-valuenow={draggedLines ?? openLines}
          tabIndex={0}
          title="Drag to resize"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onKeyDown={onKeyDown}
        />
      </>
    );
  }
);

ConfigEditor.displayName = 'ConfigEditor';

export default ConfigEditor;
