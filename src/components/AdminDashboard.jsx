import React, { useState, useEffect } from 'react';
import { SubmissionService } from '../services/SubmissionService';
import { ContentService } from '../services/ContentService';
import { AuthService } from '../services/AuthService';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('submissions'); // 'submissions' | 'content'
    const [submissions, setSubmissions] = useState([]);
    const [selectedSubmission, setSelectedSubmission] = useState(null);

    // Content Management State
    const [contentSection, setContentSection] = useState('programming'); // programming, aiTools, deployment, coding, motivation
    const [editableContent, setEditableContent] = useState(null);
    const [saveStatus, setSaveStatus] = useState('');

    useEffect(() => {
        if (activeTab === 'submissions') {
            loadSubmissions();
        } else {
            loadContent(contentSection);
        }
    }, [activeTab, contentSection]);

    const loadSubmissions = async () => {
        const data = await SubmissionService.getSubmissions();
        setSubmissions(data);
    };

    const loadContent = (section) => {
        let data;
        switch (section) {
            case 'programming':
                data = ContentService.getQuiz('programming');
                break;
            case 'aiTools':
                data = ContentService.getQuiz('aiTools');
                break;
            case 'deployment':
                data = ContentService.getQuiz('deployment');
                break;
            case 'coding':
                data = ContentService.getCodingChallenge();
                break;
            case 'motivation':
                data = ContentService.getMotivationPrompt();
                break;
            case 'pathways':
                data = ContentService.getPathwayConfig();
                break;
            default:
                data = null;
        }
        setEditableContent(data);
        setSaveStatus('');
    };

    const handleSaveContent = () => {
        switch (contentSection) {
            case 'programming':
                ContentService.saveQuiz('programming', editableContent);
                break;
            case 'aiTools':
                ContentService.saveQuiz('aiTools', editableContent);
                break;
            case 'deployment':
                ContentService.saveQuiz('deployment', editableContent);
                break;
            case 'coding':
                ContentService.saveCodingChallenge(editableContent);
                break;
            case 'motivation':
                ContentService.saveMotivationPrompt(editableContent);
                break;
            case 'pathways':
                ContentService.savePathwayConfig(editableContent);
                break;
        }
        setSaveStatus('Saved successfully!');
        setTimeout(() => setSaveStatus(''), 3000);
    };

    const handleStatusUpdate = async (id, newStatus) => {
        const updated = await SubmissionService.updateSubmission(id, { status: newStatus });
        if (updated) {
            setSubmissions(prev => prev.map(s => s.id === id ? updated : s));
            if (selectedSubmission?.id === id) {
                setSelectedSubmission(updated);
            }
        }
    };

    const renderQuizAnswers = (title, quizData, userAnswers) => {
        if (!userAnswers) return null;
        return (
            <div className="quiz-review-section">
                <h4>{title}</h4>
                {quizData.map(q => {
                    const userAnswerIndex = userAnswers[q.id];
                    const isCorrect = userAnswerIndex === q.correctAnswer;
                    return (
                        <div key={q.id} className={`answer-item ${isCorrect ? 'correct' : 'incorrect'}`}>
                            <div className="question-text">{q.id}. {q.question}</div>
                            <div className="options-display">
                                <div className={`user-choice ${isCorrect ? 'correct-choice' : 'incorrect-choice'}`}>
                                    User: {q.options[userAnswerIndex] || 'Not Answered'}
                                </div>
                                {!isCorrect && (
                                    <div className="correct-choice">
                                        Correct: {q.options[q.correctAnswer]}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const determineCategory = (scores) => {
        const config = ContentService.getPathwayConfig();
        const { programming, aiTools, deployment } = scores;
        const programmingPct = (programming / 20) * 100;
        const aiToolsPct = (aiTools / 10) * 100;
        const deploymentPct = (deployment / 15) * 100;

        if (programmingPct > config.c.thresholds.programming &&
            aiToolsPct > config.c.thresholds.aiTools &&
            deploymentPct > config.c.thresholds.deployment) {
            return { category: 'C', name: config.c.name, description: config.c.description };
        } else if (programmingPct >= config.b.thresholds.programming &&
            aiToolsPct >= config.b.thresholds.aiTools &&
            deploymentPct >= config.b.thresholds.deployment) {
            return { category: 'B', name: config.b.name, description: config.b.description };
        } else {
            return { category: 'A', name: config.a.name, description: config.a.description };
        }
    };

    const renderContentEditor = () => {
        if (!editableContent) return <div>Loading...</div>;

        if (contentSection === 'pathways') {
            // Guard against stale state (e.g. when switching from quiz array to pathway object)
            if (!editableContent || !editableContent.c) return <div>Loading...</div>;

            return (
                <div className="editor-form">
                    <h3>Category C (Advanced)</h3>
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            value={editableContent.c.name}
                            onChange={(e) => setEditableContent({ ...editableContent, c: { ...editableContent.c, name: e.target.value } })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={editableContent.c.description}
                            onChange={(e) => setEditableContent({ ...editableContent, c: { ...editableContent.c, description: e.target.value } })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Thresholds (%)</label>
                        <div className="threshold-inputs">
                            <label>Prog: <input type="number" value={editableContent.c.thresholds.programming} onChange={(e) => setEditableContent({ ...editableContent, c: { ...editableContent.c, thresholds: { ...editableContent.c.thresholds, programming: Number(e.target.value) } } })} /></label>
                            <label>AI: <input type="number" value={editableContent.c.thresholds.aiTools} onChange={(e) => setEditableContent({ ...editableContent, c: { ...editableContent.c, thresholds: { ...editableContent.c.thresholds, aiTools: Number(e.target.value) } } })} /></label>
                            <label>Deploy: <input type="number" value={editableContent.c.thresholds.deployment} onChange={(e) => setEditableContent({ ...editableContent, c: { ...editableContent.c, thresholds: { ...editableContent.c.thresholds, deployment: Number(e.target.value) } } })} /></label>
                        </div>
                    </div>

                    <h3>Category B (Ready)</h3>
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            value={editableContent.b.name}
                            onChange={(e) => setEditableContent({ ...editableContent, b: { ...editableContent.b, name: e.target.value } })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={editableContent.b.description}
                            onChange={(e) => setEditableContent({ ...editableContent, b: { ...editableContent.b, description: e.target.value } })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Thresholds (%)</label>
                        <div className="threshold-inputs">
                            <label>Prog: <input type="number" value={editableContent.b.thresholds.programming} onChange={(e) => setEditableContent({ ...editableContent, b: { ...editableContent.b, thresholds: { ...editableContent.b.thresholds, programming: Number(e.target.value) } } })} /></label>
                            <label>AI: <input type="number" value={editableContent.b.thresholds.aiTools} onChange={(e) => setEditableContent({ ...editableContent, b: { ...editableContent.b, thresholds: { ...editableContent.b.thresholds, aiTools: Number(e.target.value) } } })} /></label>
                            <label>Deploy: <input type="number" value={editableContent.b.thresholds.deployment} onChange={(e) => setEditableContent({ ...editableContent, b: { ...editableContent.b, thresholds: { ...editableContent.b.thresholds, deployment: Number(e.target.value) } } })} /></label>
                        </div>
                    </div>

                    <h3>Category A (Foundational)</h3>
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            value={editableContent.a.name}
                            onChange={(e) => setEditableContent({ ...editableContent, a: { ...editableContent.a, name: e.target.value } })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={editableContent.a.description}
                            onChange={(e) => setEditableContent({ ...editableContent, a: { ...editableContent.a, description: e.target.value } })}
                        />
                    </div>
                </div>
            );
        }

        if (contentSection === 'motivation') {
            return (
                <div className="editor-form">
                    <div className="form-group">
                        <label>Motivation Essay Prompt</label>
                        <textarea
                            value={editableContent}
                            onChange={(e) => setEditableContent(e.target.value)}
                            rows={5}
                        />
                    </div>
                </div>
            );
        }

        if (contentSection === 'coding') {
            return (
                <div className="editor-form">
                    <div className="form-group">
                        <label>Challenge Title</label>
                        <input
                            type="text"
                            value={editableContent.title}
                            onChange={(e) => setEditableContent({ ...editableContent, title: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label>Instructions (Markdown supported)</label>
                        <textarea
                            value={editableContent.instructions}
                            onChange={(e) => setEditableContent({ ...editableContent, instructions: e.target.value })}
                            rows={10}
                        />
                    </div>
                    <div className="form-group">
                        <label>Initial Code</label>
                        <textarea
                            className="code-input"
                            value={editableContent.initialCode}
                            onChange={(e) => setEditableContent({ ...editableContent, initialCode: e.target.value })}
                            rows={10}
                        />
                    </div>
                </div>
            );
        }

        // Quiz Editors
        if (!Array.isArray(editableContent)) return <div>Loading...</div>;

        return (
            <div className="quiz-editor">
                {editableContent.map((q, idx) => (
                    <div key={q.id} className="question-edit-card">
                        <div className="form-group">
                            <label>Question {q.id}</label>
                            <input
                                type="text"
                                value={q.question}
                                onChange={(e) => {
                                    const newContent = [...editableContent];
                                    newContent[idx].question = e.target.value;
                                    setEditableContent(newContent);
                                }}
                            />
                        </div>
                        <div className="options-edit">
                            <label>Options</label>
                            {q.options.map((opt, optIdx) => (
                                <div key={optIdx} className="option-row">
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                            const newContent = [...editableContent];
                                            newContent[idx].options[optIdx] = e.target.value;
                                            setEditableContent(newContent);
                                        }}
                                    />
                                    <input
                                        type="radio"
                                        name={`correct-${q.id}`}
                                        checked={q.correctAnswer === optIdx}
                                        onChange={() => {
                                            const newContent = [...editableContent];
                                            newContent[idx].correctAnswer = optIdx;
                                            setEditableContent(newContent);
                                        }}
                                    /> Correct
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="admin-dashboard">
            <div className="sidebar">
                <div className="sidebar-header">
                    <h2>Admin Panel</h2>
                </div>
                <nav className="sidebar-nav">
                    <button
                        className={activeTab === 'submissions' ? 'active' : ''}
                        onClick={() => setActiveTab('submissions')}
                    >
                        Submissions
                    </button>
                    <button
                        className={activeTab === 'content' ? 'active' : ''}
                        onClick={() => setActiveTab('content')}
                    >
                        Content Management
                    </button>
                </nav>

                <div className="sidebar-content">
                    {activeTab === 'submissions' && (
                        <div className="submission-list">
                            <h3>Candidates</h3>
                            {submissions.length === 0 ? (
                                <p className="no-data">No submissions yet</p>
                            ) : (
                                submissions.map(sub => (
                                    <div
                                        key={sub.id}
                                        className={`submission-item ${selectedSubmission?.id === sub.id ? 'active' : ''}`}
                                        onClick={() => setSelectedSubmission(sub)}
                                    >
                                        <div className="sub-email">{sub.email}</div>
                                        <div className="sub-date">{new Date(sub.timestamp).toLocaleDateString()}</div>
                                        <div className={`sub-status ${sub.status.toLowerCase().replace(' ', '-')}`}>
                                            {sub.status}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {activeTab === 'content' && (
                        <div className="content-nav">
                            <h3>Sections</h3>
                            <button onClick={() => setContentSection('programming')} className={contentSection === 'programming' ? 'active' : ''}>Programming Quiz</button>
                            <button onClick={() => setContentSection('coding')} className={contentSection === 'coding' ? 'active' : ''}>Coding Challenge</button>
                            <button onClick={() => setContentSection('aiTools')} className={contentSection === 'aiTools' ? 'active' : ''}>AI Tools Quiz</button>
                            <button onClick={() => setContentSection('deployment')} className={contentSection === 'deployment' ? 'active' : ''}>Deployment Quiz</button>
                            <button onClick={() => setContentSection('motivation')} className={contentSection === 'motivation' ? 'active' : ''}>Motivation Essay</button>
                            <button onClick={() => setContentSection('pathways')} className={contentSection === 'pathways' ? 'active' : ''}>Pathway Configuration</button>
                        </div>
                    )}
                </div>

                <div className="sidebar-footer">
                    <button
                        className="logout-btn"
                        onClick={() => {
                            AuthService.logout();
                            window.location.href = '/login';
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="main-content">
                {activeTab === 'submissions' ? (
                    selectedSubmission ? (
                        <div className="submission-detail">
                            <header className="detail-header">
                                <div>
                                    <h1>{selectedSubmission.email}</h1>
                                    <p>Submitted: {new Date(selectedSubmission.timestamp).toLocaleString()}</p>
                                </div>
                                <div className="actions">
                                    <select
                                        value={selectedSubmission.status}
                                        onChange={(e) => handleStatusUpdate(selectedSubmission.id, e.target.value)}
                                    >
                                        <option value="Pending Review">Pending Review</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>
                            </header>

                            <div className="detail-grid">
                                <div className="card category-card">
                                    {(() => {
                                        const { category, name, description } = determineCategory(selectedSubmission.scores);
                                        return (
                                            <>
                                                <h3>Suggested Pathway: Category {category}</h3>
                                                <div className="category-details">
                                                    <strong>{name}</strong>
                                                    <p>{description}</p>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>

                                <div className="card scores-card">
                                    <h3>Auto-Graded Scores</h3>
                                    <div className="score-row">
                                        <span>Programming:</span>
                                        <strong>{selectedSubmission.scores.programming}/20</strong>
                                    </div>
                                    <div className="score-row">
                                        <span>AI Tools:</span>
                                        <strong>{selectedSubmission.scores.aiTools}/10</strong>
                                    </div>
                                    <div className="score-row">
                                        <span>Deployment:</span>
                                        <strong>{selectedSubmission.scores.deployment}/15</strong>
                                    </div>
                                </div>

                                <div className="card answers-card">
                                    <h3>Detailed Answers</h3>
                                    {renderQuizAnswers('Programming Fundamentals', ContentService.getQuiz('programming'), selectedSubmission.answers.programming)}
                                    {renderQuizAnswers('AI Tools Awareness', ContentService.getQuiz('aiTools'), selectedSubmission.answers.aiTools)}
                                    {renderQuizAnswers('Deployment Basics', ContentService.getQuiz('deployment'), selectedSubmission.answers.deployment)}
                                </div>

                                <div className="card coding-card">
                                    <h3>Coding Challenge</h3>
                                    <pre className="code-block">{selectedSubmission.codingResponse || 'No code submitted'}</pre>
                                </div>

                                <div className="card essay-card">
                                    <h3>Motivation Essay</h3>
                                    <div className="essay-content">
                                        {selectedSubmission.motivationResponse || 'No essay submitted'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <p>Select a submission to view details</p>
                        </div>
                    )
                ) : (
                    <div className="content-editor">
                        <header className="editor-header">
                            <h2>Edit Content: {contentSection}</h2>
                            <div className="editor-actions">
                                {saveStatus && <span className="save-status">{saveStatus}</span>}
                                <button className="save-btn" onClick={handleSaveContent}>Save Changes</button>
                            </div>
                        </header>
                        <div className="editor-body">
                            {renderContentEditor()}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
