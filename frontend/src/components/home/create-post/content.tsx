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
        className="block text-sm font-medium text-white mb-2"
      >
        Content
      </label>
      <textarea
        id="content"
        name="content"
        value={content}
        onChange={onChange}
        className="w-full border border-gray-300 rounded-md p-2"
        rows={4}
        placeholder="Write your post content here..."
      />
    </div>
  );
};

export default ContentInput;