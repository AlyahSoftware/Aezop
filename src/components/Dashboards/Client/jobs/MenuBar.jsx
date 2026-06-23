import React from 'react';
import { Button, Space, Divider } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  StrikethroughOutlined,
  CodeOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  FormatPainterOutlined,
} from '@ant-design/icons';

const MenuBar = ({ editor }) => {
  if (!editor) {
    return null;
  }

  return (
    <div style={{ marginBottom: '8px' }}>
      <Space wrap size="small">
        <Button
          type={editor.isActive('bold') ? 'primary' : 'default'}
          size="small"
          icon={<BoldOutlined />}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <Button
          type={editor.isActive('italic') ? 'primary' : 'default'}
          size="small"
          icon={<ItalicOutlined />}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <Button
          type={editor.isActive('underline') ? 'primary' : 'default'}
          size="small"
          icon={<UnderlineOutlined />}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <Button
          type={editor.isActive('strike') ? 'primary' : 'default'}
          size="small"
          icon={<StrikethroughOutlined />}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />
        <Button
          type={editor.isActive('code') ? 'primary' : 'default'}
          size="small"
          icon={<CodeOutlined />}
          onClick={() => editor.chain().focus().toggleCode().run()}
        />
        
        <Divider type="vertical" />
        
        <Button
          type={editor.isActive('bulletList') ? 'primary' : 'default'}
          size="small"
          icon={<UnorderedListOutlined />}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <Button
          type={editor.isActive('orderedList') ? 'primary' : 'default'}
          size="small"
          icon={<OrderedListOutlined />}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
        
        <Divider type="vertical" />
        
        <Button
          type={editor.isActive({ textAlign: 'left' }) ? 'primary' : 'default'}
          size="small"
          icon={<AlignLeftOutlined />}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        />
        <Button
          type={editor.isActive({ textAlign: 'center' }) ? 'primary' : 'default'}
          size="small"
          icon={<AlignCenterOutlined />}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        />
        <Button
          type={editor.isActive({ textAlign: 'right' }) ? 'primary' : 'default'}
          size="small"
          icon={<AlignRightOutlined />}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        />
        
        <Divider type="vertical" />
        
        <Button
          type="default"
          size="small"
          icon={<FormatPainterOutlined />}
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
        >
          Clear Format
        </Button>
      </Space>
    </div>
  );
};

export default MenuBar;