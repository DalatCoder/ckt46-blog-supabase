'use client';

import MDEditor from '@uiw/react-md-editor';
import { useState } from 'react';

export default function MarkdownEditor({ 
  initialValue = '', 
}: { 
  initialValue?: string, 
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <div data-color-mode="light">
      <MDEditor
        value={value}
        onChange={(val) => setValue(val || '')}
        height={500}
      />
      {/* Input ẩn để submit giá trị theo Form thông thường của Next.js */}
      <input type="hidden" name="content" value={value} />
    </div>
  );
}
