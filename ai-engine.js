// ai-engine.js - FIXED with No Spoilers + Difficulty System + Custom Code Analysis

class AIEngine {
    constructor() {
        this.apiKey = CONFIG.GEMINI_API_KEY;
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';
        this.challengeCache = {}; // Track challenges to prevent duplicates
    }

    async callGemini(prompt, maxTokens = 1024) {
        try {
            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.9, // Increased for more variety
                        maxOutputTokens: maxTokens,
                        topP: 0.95,
                        topK: 40
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Gemini API Error:', errorData);
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                console.error('Invalid response structure:', data);
                throw new Error('Invalid API response structure');
            }

            const text = data.candidates[0].content.parts[0].text;
            console.log('✅ Gemini Response received');
            return text;
        } catch (error) {
            console.error('❌ Gemini API Call Failed:', error);
            throw error;
        }
    }

    async analyzeCustomCode(code, userIssues = '') {
        const issuesContext = userIssues ? `\n\nUSER REPORTED ISSUES:\n${userIssues}` : '';

        const prompt = `You are a senior JavaScript code reviewer. Analyze the following code for bugs and issues.${issuesContext}

CODE TO ANALYZE:
${code}

CRITICAL INSTRUCTIONS:
1. Find ALL bugs in the code (syntax errors, logic errors, runtime issues, etc.)
2. For EACH bug found, create a separate challenge
3. Return a JSON array where each element represents ONE bug
4. Each bug should be presented as a game challenge with:
   - buggyCode: the EXACT code with that specific bug
   - correctCode: the code with ONLY that bug fixed
   - monsterName: a MYSTERIOUS name (NO spoilers about the bug type)
   - bugType: a vague description (don't reveal the exact bug)
   - description: mysterious hint about what's wrong
   - hint: helpful hint that guides without giving away the answer
   - explanation: detailed explanation of the bug and fix

EXAMPLES OF GOOD MONSTER NAMES:
- "Shadow Lurker" ✅
- "Code Phantom" ✅  
- "Digital Demon" ✅
- "Semicolon Stealer" ❌ (spoiler!)

If NO bugs found, return a single challenge explaining the code is clean.

Return ONLY a JSON array with NO markdown, NO backticks:
[
  {
    "buggyCode": "...",
    "correctCode": "...",
    "monsterName": "...",
    "bugType": "...",
    "description": "...",
    "hint": "...",
    "explanation": "..."
  }
]

RESPOND WITH ONLY THE JSON ARRAY.`;

        try {
            console.log('🔍 Analyzing custom code with Gemini...');
            const response = await this.callGemini(prompt, 2500);

            let jsonText = response.trim();

            // Clean markdown
            if (jsonText.includes('```json')) {
                jsonText = jsonText.split('```json')[1].split('```')[0].trim();
            } else if (jsonText.includes('```')) {
                jsonText = jsonText.split('```')[1].split('```')[0].trim();
            }

            const firstBracket = jsonText.indexOf('[');
            if (firstBracket > 0) {
                jsonText = jsonText.substring(firstBracket);
            }

            const lastBracket = jsonText.lastIndexOf(']');
            if (lastBracket !== -1) {
                jsonText = jsonText.substring(0, lastBracket + 1);
            }

            const bugs = JSON.parse(jsonText);
            console.log(`✅ Found ${bugs.length} bug(s) in custom code`);
            return bugs;
        } catch (error) {
            console.error('❌ Custom code analysis failed:', error);
            throw new Error('Failed to analyze code. Please check your code and try again.');
        }
    }

    getDifficultySettings(difficulty) {
        const settings = {
            beginner: {
                complexity: 'very simple',
                codeLength: '3-5 lines',
                bugObviousness: 'very obvious',
                difficultyLevel: 2
            },
            intermediate: {
                complexity: 'moderate',
                codeLength: '5-8 lines',
                bugObviousness: 'somewhat obvious',
                difficultyLevel: 5
            },
            advanced: {
                complexity: 'complex',
                codeLength: '8-12 lines',
                bugObviousness: 'subtle',
                difficultyLevel: 7
            },
            expert: {
                complexity: 'very complex',
                codeLength: '10-15 lines',
                bugObviousness: 'very subtle',
                difficultyLevel: 9
            }
        };
        return settings[difficulty] || settings.intermediate;
    }

    async generateChallenge(level, userDifficulty) {
        // Progressive difficulty: increase every 3 levels
        const levelBonus = Math.floor(level / 3);
        const settings = this.getDifficultySettings(userDifficulty);
        const actualDifficulty = Math.min(10, settings.difficultyLevel + levelBonus);

        const bugCategories = [
            'syntax error (missing semicolon, bracket, or parenthesis)',
            'logic error (wrong operator like = instead of ==)',
            'off-by-one error in loops',
            'undefined or undeclared variable',
            'type mismatch or coercion issue',
            'incorrect array or string method',
            'missing return statement',
            'scope-related bug',
            'incorrect function call or missing parameter',
            'async/promise handling error'
        ];

        // Select bug based on level to ensure variety
        const randomBugCategory = bugCategories[level % bugCategories.length];

        // Add timestamp to ensure unique prompts
        const timestamp = Date.now();

        const prompt = `You are creating a coding challenge for a debugging game. Generate a UNIQUE JavaScript code challenge for level ${level}.

TIMESTAMP: ${timestamp}
LEVEL: ${level}

REQUIREMENTS:
- Difficulty: ${actualDifficulty}/10
- Code length: ${settings.codeLength}
- Bug type: ${randomBugCategory}
- Bug obviousness: ${settings.bugObviousness}

CRITICAL RULES:
1. Create REALISTIC JavaScript code with ONE clear bug
2. The bug must be: ${randomBugCategory}
3. Monster name should be MYSTERIOUS and NOT reveal the bug type (examples: "Shadow Creeper", "Code Phantom", "Digital Demon")
4. Description should be VAGUE and mysterious (example: "A mysterious force corrupts your code...")
5. DO NOT mention the specific bug type in the monster name or description
6. Keep code practical and educational
7. Make the bug CLEAR once found but NOT obvious from the description
8. CREATE A COMPLETELY NEW AND DIFFERENT EXAMPLE - do not reuse previous examples
9. Use different variable names, function names, and scenarios for each level

EXAMPLES OF GOOD NAMES (mysterious, no spoilers):
- "The Phantom Bug" ❌ TOO OBVIOUS
- "Shadow Lurker" ✅ GOOD
- "Semicolon Stealer" ❌ SPOILER
- "Code Corruptor" ✅ GOOD

VARIETY REQUIREMENTS FOR LEVEL ${level}:
- Use unique function/variable names
- Create different scenarios (calculations, strings, arrays, objects, etc.)
- Vary the context and purpose of the code

Return ONLY valid JSON with NO markdown, NO backticks:
{
  "buggyCode": "function calculate(x, y) {\\n  let result = x + y\\n  return result;\\n}",
  "correctCode": "function calculate(x, y) {\\n  let result = x + y;\\n  return result;\\n}",
  "monsterName": "The Void Stalker",
  "bugType": "Hidden syntax corruption",
  "description": "A mysterious entity has corrupted this function. Something feels... incomplete.",
  "hint": "Focus on the statement endings. Does each line properly terminate?",
  "explanation": "The bug was a missing semicolon on line 2 after the addition operation. JavaScript's automatic semicolon insertion can mask this, but explicit semicolons prevent unexpected behavior."
}

RESPOND WITH ONLY THE JSON.`;

        try {
            console.log(`🔍 Generating ${userDifficulty} challenge for LEVEL ${level} (difficulty ${actualDifficulty}/10)`);
            console.log(`🎯 Target bug type: ${randomBugCategory}`);

            const response = await this.callGemini(prompt, 1500);

            let jsonText = response.trim();

            // Clean markdown
            if (jsonText.includes('```json')) {
                jsonText = jsonText.split('```json')[1].split('```')[0].trim();
            } else if (jsonText.includes('```')) {
                jsonText = jsonText.split('```')[1].split('```')[0].trim();
            }

            const firstBrace = jsonText.indexOf('{');
            if (firstBrace > 0) {
                jsonText = jsonText.substring(firstBrace);
            }

            const lastBrace = jsonText.lastIndexOf('}');
            if (lastBrace !== -1) {
                jsonText = jsonText.substring(0, lastBrace + 1);
            }

            const challenge = JSON.parse(jsonText);
            console.log(`✅ Challenge generated for level ${level}:`, challenge.monsterName);
            console.log(`📝 Code snippet: ${challenge.buggyCode.substring(0, 50)}...`);

            return challenge;
        } catch (error) {
            console.error(`âŒ Challenge generation failed for level ${level}, using fallback:`, error);
            return this.getFallbackChallenge(level, userDifficulty);
        }
    }

    async getPersonalizedHint(code, bugType) {
        const prompt = `You are a friendly coding mentor helping a student debug code.

BUGGY CODE:
${code}

Give a HELPFUL, SPECIFIC hint (2-3 sentences MAX) that:
1. Points to the general area of the problem
2. Asks a guiding question
3. Does NOT reveal the exact answer or line number

Be encouraging and guide them to discover it themselves!

Your hint:`;

        try {
            const hint = await this.callGemini(prompt, 200);
            return hint.trim();
        } catch (error) {
            console.error('Hint generation failed:', error);
            return `Look carefully at your syntax and logic. Something small might be missing or incorrect. Take it line by line!`;
        }
    }

    async explainBug(buggyCode, correctCode, bugType) {
        const prompt = `You are a coding instructor explaining a bug fix.

BUGGY CODE:
${buggyCode}

CORRECT CODE:
${correctCode}

Explain in 3-4 sentences:
1. WHAT was wrong (be specific with line references)
2. WHY it caused a problem
3. HOW the fix works
4. A quick tip to avoid this

Be clear and educational!

Your explanation:`;

        try {
            const explanation = await this.callGemini(prompt, 400);
            return explanation.trim();
        } catch (error) {
            console.error('Explanation failed:', error);
            return `This code had a bug that could cause unexpected behavior. The corrected version fixes the issue by using proper syntax and logic. Always double-check your code carefully!`;
        }
    }

    async analyzePlayerCode(playerCode, correctCode) {
        const prompt = `Compare these code snippets:

STUDENT'S CODE:
${playerCode}

CORRECT CODE:
${correctCode}

In 1-2 sentences:
- If essentially the same (ignoring whitespace): Enthusiastically praise
- If different: Point out WHAT area is wrong (don't give exact fix)

Your feedback:`;

        try {
            const feedback = await this.callGemini(prompt, 150);
            return feedback.trim();
        } catch (error) {
            return null;
        }
    }

    async getCelebrationMessage(score, streak, level) {
        const prompt = `Player beat level ${level}! Score: ${score}, Streak: ${streak}

Give ONE short gaming-style celebration (max 10 words) with emoji. Be hyped!

Your celebration:`;

        try {
            const celebration = await this.callGemini(prompt, 100);
            return celebration.trim();
        } catch (error) {
            return `🔥 Level ${level} crushed! Keep going!`;
        }
    }

    getFallbackChallenge(level, difficulty) {
        const fallbacks = {
            beginner: [
                {
                    buggyCode: `function greet(name) {\n  console.log("Hello, " + name)\n  return true;\n}`,
                    correctCode: `function greet(name) {\n  console.log("Hello, " + name);\n  return true;\n}`,
                    monsterName: "The Silent Phantom",
                    bugType: "Mysterious syntax issue",
                    description: "Something feels incomplete in this greeting...",
                    hint: "Check the endings of your statements. Is something missing?",
                    explanation: "A semicolon was missing after the console.log statement. While JavaScript sometimes works without them, semicolons are best practice."
                }
            ],
            intermediate: [
                {
                    buggyCode: `function isEligible(age) {\n  if (age = 18) {\n    return true;\n  }\n  return false;\n}`,
                    correctCode: `function isEligible(age) {\n  if (age >= 18) {\n    return true;\n  }\n  return false;\n}`,
                    monsterName: "The Logic Twister",
                    bugType: "Conditional corruption",
                    description: "This function's decision-making has been compromised...",
                    hint: "Look at your comparison. Are you checking or changing the value?",
                    explanation: "The condition used = (assignment) instead of >= (comparison). This assigns 18 to age rather than comparing. Use comparison operators in conditions."
                }
            ],
            advanced: [
                {
                    buggyCode: `function processArray(arr) {\n  let result = [];\n  for (let i = 0; i <= arr.length; i++) {\n    result.push(arr[i] * 2);\n  }\n  return result;\n}`,
                    correctCode: `function processArray(arr) {\n  let result = [];\n  for (let i = 0; i < arr.length; i++) {\n    result.push(arr[i] * 2);\n  }\n  return result;\n}`,
                    monsterName: "The Boundary Breaker",
                    bugType: "Loop anomaly",
                    description: "This loop ventures beyond safe limits...",
                    hint: "Consider your loop boundaries. What's the last valid index?",
                    explanation: "The loop used <= instead of <. Array indices run from 0 to length-1, so <= causes an attempt to access arr[length] which is undefined."
                }
            ],
            expert: [
                {
                    buggyCode: `function fetchData() {\n  let data;\n  setTimeout(() => {\n    data = "loaded";\n  }, 100);\n  return data;\n}`,
                    correctCode: `async function fetchData() {\n  return new Promise(resolve => {\n    setTimeout(() => {\n      resolve("loaded");\n    }, 100);\n  });\n}`,
                    monsterName: "The Time Distorter",
                    bugType: "Asynchronous anomaly",
                    description: "Time itself seems corrupted in this function...",
                    hint: "Think about timing. Does the function wait for the operation to complete?",
                    explanation: "The function returns before setTimeout completes, returning undefined. Asynchronous operations need Promises or async/await to handle timing properly."
                }
            ]
        };

        const difficultyFallbacks = fallbacks[difficulty] || fallbacks.intermediate;
        return difficultyFallbacks[level % difficultyFallbacks.length];
    }
}