import React, { useState } from 'react';
import '../styles/Quiz.css';

const Quiz = ({ title, questions, onComplete }) => {
    const [answers, setAnswers] = useState({});

    const handleOptionSelect = (questionId, optionIndex) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: optionIndex
        }));
    };

    const handleSubmit = () => {
        // Calculate score
        let score = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                score++;
            }
        });
        onComplete(score, answers);
    };

    const allAnswered = questions.every(q => answers[q.id] !== undefined);

    return (
        <div className="quiz-container">
            <h2>{title}</h2>
            {questions.map((q, index) => (
                <div key={q.id} className="question-card">
                    <h3>{index + 1}. {q.question}</h3>
                    <div className="options-grid">
                        {q.options.map((option, optIndex) => (
                            <button
                                key={optIndex}
                                className={`option-btn ${answers[q.id] === optIndex ? 'selected' : ''}`}
                                onClick={() => handleOptionSelect(q.id, optIndex)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            ))}
            <button
                className="submit-btn"
                disabled={!allAnswered}
                onClick={handleSubmit}
            >
                Submit Quiz
            </button>
        </div>
    );
};

export default Quiz;
