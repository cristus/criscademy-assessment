import React, { useState, useEffect } from 'react';
import '../styles/CodingChallenge.css';

const CodingChallenge = ({ onSubmit, content }) => {
    const [code, setCode] = useState('');

    useEffect(() => {
        if (content?.initialCode) {
            setCode(content.initialCode);
        }
    }, [content]);

    if (!content) return <div>Loading...</div>;

    return (
        <div className="coding-challenge-container">
            <div className="challenge-instructions">
                <h2>{content.title}</h2>
                <div className="instructions-content">
                    <div dangerouslySetInnerHTML={{ __html: content.instructions.replace(/\n/g, '<br/>') }} />
                </div>
            </div>

            <div className="code-editor-section">
                <div className="editor-header">
                    <span>Code Editor</span>
                    <span className="language-badge">JS/Python/Java/C#</span>
                </div>
                <textarea
                    className="code-textarea"
                    placeholder="// Write your solution here..."
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                ></textarea>
                <div className="editor-actions">
                    <button
                        className="submit-btn"
                        onClick={() => onSubmit(code)}
                        disabled={!code.trim()}
                    >
                        Submit Solution
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CodingChallenge;
