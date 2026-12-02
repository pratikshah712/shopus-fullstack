import { Children, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import "highlight.js/styles/github-dark.css";

const getTextContent = (node) => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  return getTextContent(node?.props?.children);
};

function ChatMessageContent({ content, isStreaming = false }) {
  const [copyStatus, setCopyStatus] = useState("");

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus(`${label} copied`);
    } catch {
      setCopyStatus(`Could not copy ${label.toLowerCase()}`);
    }
  };

  return (
    <div className={`shopus-chat-markdown${isStreaming ? " shopus-chat-markdown-streaming" : ""}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, rehypeSanitize]}
        components={{
          a: ({ href, children, ...props }) => {
            const external = /^https?:\/\//i.test(href || "");
            return (
              <a
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                {...props}
              >
                {children}
              </a>
            );
          },
          pre: ({ children }) => {
            const code = Children.toArray(children).map(getTextContent).join("");
            return (
              <div className="shopus-chat-code">
                <button type="button" onClick={() => copyText(code, "Code")}>Copy code</button>
                <pre>{children}</pre>
              </div>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
      {content && !isStreaming && (
        <button
          className="shopus-chat-copy-response"
          type="button"
          onClick={() => copyText(content, "Response")}
        >
          Copy response
        </button>
      )}
      {copyStatus && <span className="shopus-chat-copy-status" role="status">{copyStatus}</span>}
    </div>
  );
}

export default ChatMessageContent;
