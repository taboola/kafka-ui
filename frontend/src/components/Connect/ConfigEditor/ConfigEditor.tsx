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
    const dragRef = React.useRef(0);
    const [openLines, setOpenLines] = React.useState(OPEN_LINES);
    const [draggedLines, setDraggedLines] = React.useState<number>();

    // The page above the editor loads in steps and pushes it down, so measure
    // again when the page changes its size.
    React.useLayoutEffect(() => {
      const measure = () => {
        const top = wrapperRef.current?.getBoundingClientRect().top ?? 0;
        const free = window.innerHeight - top - window.scrollY - BOTTOM_SPACE;
        setOpenLines(Math.max(OPEN_LINES, Math.floor(free / LINE_HEIGHT)));
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      return () => observer.disconnect();
    }, []);

    const resizeTo = (pixels: number) =>
      setDraggedLines(Math.max(MIN_LINES, Math.round(pixels / LINE_HEIGHT)));

    const height = () => wrapperRef.current?.clientHeight ?? 0;

    // Relative to the start: the page can scroll while the editor shrinks.
    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = height() - e.clientY;
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        resizeTo(dragRef.current + e.clientY);
      }
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
      if (!['ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setDraggedLines((lines = Math.round(height() / LINE_HEIGHT)) =>
        Math.max(MIN_LINES, lines + step)
      );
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
