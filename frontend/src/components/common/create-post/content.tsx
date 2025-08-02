import { FC, ChangeEvent } from "react";

interface ContentInputProps {
  content: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}

const ContentInput: FC<ContentInputProps> = ({ content, onChange }) => {
  return (
    <div className="mb-4">
      <label
        htmlFor="content"
        className="block text-sm font-medium text-[var(--text)] mb-2"
      >
        Content
      </label>
      <textarea
        id="content"
        name="content"
        value={content}
        onChange={onChange}
        className={`${content ? 'border-[var(--neon-color)]' : 'border-[var(--border-100)] '} w-full border outline-none scrollBar-Style2 text-[var(--text)] max-h-30 hover:border-[var(--neon-color)] focus:border-[var(--neon-color)] rounded-md p-2`}
        rows={4}
        maxLength={500}
        placeholder="Write your post content here..."
      />
    </div>
  );
};

export default ContentInput;
