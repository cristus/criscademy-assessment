import React, { useState, useEffect } from 'react';
import Quiz from './Quiz';
import CodingChallenge from './CodingChallenge';
import Results from './Results';
import { SubmissionService } from '../services/SubmissionService';
import { ContentService } from '../services/ContentService';
import '../styles/AssessmentFlow.css';

const STEPS = {
    WELCOME: 'welcome',
    EMAIL: 'email',
    PROGRAMMING: 'programming',
    CODING: 'coding',
    AI_TOOLS: 'ai_tools',
    DEPLOYMENT: 'deployment',
    MOTIVATION: 'motivation',
    RESULTS: 'results'
};

const AssessmentFlow = () => {
    const [currentStep, setCurrentStep] = useState(STEPS.WELCOME);
    const [email, setEmail] = useState('');
    const [scores, setScores] = useState({
        programming: 0,
        aiTools: 0,
        deployment: 0
    });
    const [answers, setAnswers] = useState({});
    const [codingResponse, setCodingResponse] = useState('');
    const [motivationResponse, setMotivationResponse] = useState('');

    // Dynamic Content State
    const [content, setContent] = useState({
        programmingQuiz: [],
        aiToolsQuiz: [],
        deploymentQuiz: [],
        codingChallenge: null,
        motivationPrompt: ''
    });

    useEffect(() => {
        setContent({
            programmingQuiz: ContentService.getQuiz('programming'),
            aiToolsQuiz: ContentService.getQuiz('aiTools'),
            deploymentQuiz: ContentService.getQuiz('deployment'),
            codingChallenge: ContentService.getCodingChallenge(),
            motivationPrompt: ContentService.getMotivationPrompt()
        });
    }, []);

    const handleQuizComplete = (quizName, score, quizAnswers) => {
        setScores(prev => ({ ...prev, [quizName]: score }));
        setAnswers(prev => ({ ...prev, [quizName]: quizAnswers }));

        if (quizName === 'programming') setCurrentStep(STEPS.CODING);
        if (quizName === 'aiTools') setCurrentStep(STEPS.DEPLOYMENT);
        if (quizName === 'deployment') setCurrentStep(STEPS.MOTIVATION);
    };

    const handleCodingSubmit = (code) => {
        setCodingResponse(code);
        setCurrentStep(STEPS.AI_TOOLS);
    };

    const handleMotivationSubmit = async (essay) => {
        setMotivationResponse(essay);

        // Save submission
        const submissionData = {
            email,
            scores,
            answers,
            codingResponse: codingResponse,
            motivationResponse: essay
        };

        const finalData = {
            ...submissionData,
            codingResponse: codingResponse
        };

        try {
            await SubmissionService.saveSubmission(finalData);
            setCurrentStep(STEPS.RESULTS);
        } catch (error) {
            console.error("Failed to save submission", error);
            // Optionally handle error UI here, but for now just log it
            alert("There was an error saving your submission. Please try again.");
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case STEPS.WELCOME:
                return (
                    <div className="welcome-screen">
                        <h1>Turquoic Developer Assessment</h1>
                        <p>This assessment will evaluate your readiness for the program.</p>
                        <button onClick={() => setCurrentStep(STEPS.EMAIL)}>Start Assessment</button>
                    </div>
                );
            case STEPS.EMAIL:
                return (
                    <div className="email-screen">
                        <h2>Let's get started</h2>
                        <p>Please enter your email address to begin.</p>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="email-input"
                        />
                        <button
                            onClick={() => email && setCurrentStep(STEPS.PROGRAMMING)}
                            disabled={!email}
                        >
                            Continue
                        </button>
                    </div>
                );
            case STEPS.PROGRAMMING:
                return (
                    <Quiz
                        title="Programming Fundamentals"
                        questions={content.programmingQuiz}
                        onComplete={(score, answers) => handleQuizComplete('programming', score, answers)}
                    />
                );
            case STEPS.CODING:
                return (
                    <CodingChallenge
                        onSubmit={handleCodingSubmit}
                        content={content.codingChallenge}
                    />
                );
            case STEPS.AI_TOOLS:
                return (
                    <Quiz
                        title="AI Tools Awareness"
                        questions={content.aiToolsQuiz}
                        onComplete={(score, answers) => handleQuizComplete('aiTools', score, answers)}
                    />
                );
            case STEPS.DEPLOYMENT:
                return (
                    <Quiz
                        title="Deployment Basics"
                        questions={content.deploymentQuiz}
                        onComplete={(score, answers) => handleQuizComplete('deployment', score, answers)}
                    />
                );
            case STEPS.MOTIVATION:
                return (
                    <div className="motivation-essay">
                        <h2>Motivation Assessment</h2>
                        <p>{content.motivationPrompt}</p>
                        <textarea
                            placeholder="Write your essay here..."
                            onChange={(e) => setMotivationResponse(e.target.value)}
                        ></textarea>
                        <button onClick={() => handleMotivationSubmit(motivationResponse)}>Finish Assessment</button>
                    </div>
                );
            case STEPS.RESULTS:
                return <Results scores={scores} />;
            default:
                return <div>Unknown Step</div>;
        }
    };

    return (
        <div className="assessment-flow">
            {renderStep()}
        </div>
    );
};

export default AssessmentFlow;
