import React, { useState, useEffect } from 'react';
import { ContentService } from '../services/ContentService';
import '../styles/Results.css';

const Results = ({ scores }) => {
    const { programming, aiTools, deployment } = scores;
    const [categoryData, setCategoryData] = useState(null);

    // Calculate percentages
    const programmingPct = (programming / 20) * 100;
    const aiToolsPct = (aiTools / 10) * 100;
    const deploymentPct = (deployment / 15) * 100;

    useEffect(() => {
        const config = ContentService.getPathwayConfig();

        let category = 'A';
        let name = config.a.name;
        let description = config.a.description;

        // Check Category C
        if (programmingPct > config.c.thresholds.programming &&
            aiToolsPct > config.c.thresholds.aiTools &&
            deploymentPct > config.c.thresholds.deployment) {
            category = 'C';
            name = config.c.name;
            description = config.c.description;
        }
        // Check Category B
        else if (programmingPct >= config.b.thresholds.programming &&
            aiToolsPct >= config.b.thresholds.aiTools &&
            deploymentPct >= config.b.thresholds.deployment) {
            category = 'B';
            name = config.b.name;
            description = config.b.description;
        }

        setCategoryData({ category, name, description });
    }, [programmingPct, aiToolsPct, deploymentPct]);

    if (!categoryData) return <div>Calculating results...</div>;

    return (
        <div className="results-container">
            <h1>Assessment Complete</h1>

            <div className="category-card">
                <h2>Category {categoryData.category}</h2>
                <h3>{categoryData.name}</h3>
                <p>{categoryData.description}</p>
            </div>

            <div className="score-breakdown">
                <h3>Score Breakdown</h3>
                <div className="score-item">
                    <span>Programming Fundamentals:</span>
                    <span>{programming}/20 ({programmingPct.toFixed(0)}%)</span>
                </div>
                <div className="score-item">
                    <span>AI Tools Awareness:</span>
                    <span>{aiTools}/10 ({aiToolsPct.toFixed(0)}%)</span>
                </div>
                <div className="score-item">
                    <span>Deployment Basics:</span>
                    <span>{deployment}/15 ({deploymentPct.toFixed(0)}%)</span>
                </div>
            </div>
        </div>
    );
};

export default Results;
