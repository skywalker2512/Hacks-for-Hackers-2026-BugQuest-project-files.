class BugQuest {
    constructor() {
        this.currentLevel = 0;
        this.playerHP = 100;
        this.maxPlayerHP = 100;
        this.score = 0;
        this.streak = 0;
        this.hintsUsed = 0;
        this.gaveUp = false;
        this.aiEngine = new AIEngine();
        this.currentChallenge = null;
        this.difficulty = 'intermediate';
        this.gameMode = 'normal';
        this.customBugs = [];
        this.customBugIndex = 0;
        this.initializeGame();
        this.attachEventListeners();
    }

    async initializeGame() {
        this.difficulty = document.getElementById('difficulty-select').value;
        this.gameMode = document.getElementById('mode-select').value;

        if (this.gameMode === 'normal') {
            await this.loadLevel(0);
        }
        this.updateUI();
    }

    showLoading() {
        document.getElementById('loading-overlay').style.display = 'flex';
    }

    hideLoading() {
        document.getElementById('loading-overlay').style.display = 'none';
    }

    async loadLevel(levelIndex) {
        if (this.gameMode === 'custom') {
            if (this.customBugIndex >= this.customBugs.length) {
                this.customGameComplete();
                return;
            }

            this.showLoading();
            this.currentLevel = this.customBugIndex;
            this.hintsUsed = 0;
            this.gaveUp = false;

            this.currentChallenge = this.customBugs[this.customBugIndex];

            this.maxMonsterHP = 60 + (this.customBugIndex * 20);
            this.currentMonsterHP = this.maxMonsterHP;

            const monsterSprites = ['👽', '🤖', '😈', '👹', '🤖', '👻', '💀', '🐉', '⚡', '🔮', '🌀', '💥', '🎭', '👿', '☀️'];
            const sprite = monsterSprites[this.customBugIndex % monsterSprites.length];

            document.getElementById('current-level').textContent = this.customBugIndex + 1;
            document.getElementById('level-title').textContent = `Bug ${this.customBugIndex + 1}/${this.customBugs.length}: ${this.currentChallenge.monsterName}`;
            document.getElementById('level-description').textContent = this.currentChallenge.description;
            document.getElementById('monster-name').textContent = this.currentChallenge.monsterName;
            document.getElementById('bug-type').textContent = this.currentChallenge.bugType;
            document.querySelector('.monster-sprite').textContent = sprite;
            document.getElementById('monster-hp').textContent = this.currentMonsterHP;
            document.getElementById('monster-max-hp').textContent = this.maxMonsterHP;
            document.getElementById('code-input').value = this.currentChallenge.buggyCode;

            document.getElementById('hint-btn').disabled = false;
            document.getElementById('explain-btn').disabled = false;
            document.getElementById('give-up-btn').disabled = false;
            document.getElementById('attack-btn').disabled = false;

            document.getElementById('ai-explanation').style.display = 'none';

            this.updateMonsterHP();
            this.addLog(`⚔️ Bug ${this.customBugIndex + 1}/${this.customBugs.length}: ${this.currentChallenge.monsterName}!`);
            this.hideFeedback();
            this.hideLoading();
        } else {
            // NORMAL MODE - THIS IS THE CRITICAL FIX
            if (levelIndex >= 15) {
                this.gameComplete();
                return;
            }

            this.showLoading();
            
            // CRITICAL: Set current level BEFORE generating challenge
            this.currentLevel = levelIndex;
            this.hintsUsed = 0;
            this.gaveUp = false;

            // Get current difficulty
            this.difficulty = document.getElementById('difficulty-select').value;

            // CRITICAL FIX: Force new challenge generation with explicit level
            console.log(`🎯 LOADING LEVEL ${levelIndex} - Generating NEW challenge`);
            console.log(`📊 Current level state: ${this.currentLevel}`);
            
            // FORCE FRESH GENERATION - pass levelIndex directly, not this.currentLevel
            this.currentChallenge = null; // Clear old challenge
            this.currentChallenge = await this.aiEngine.generateChallenge(levelIndex + 1, this.difficulty);
            
            console.log(`✅ NEW Challenge loaded for level ${levelIndex}:`, this.currentChallenge.monsterName);
            console.log(`📝 Bug code preview:`, this.currentChallenge.buggyCode.substring(0, 80));

            // Calculate monster HP
            const baseHP = {
                beginner: 40,
                intermediate: 60,
                advanced: 80,
                expert: 100
            };
            this.maxMonsterHP = baseHP[this.difficulty] + (levelIndex * 15);
            this.currentMonsterHP = this.maxMonsterHP;

            const monsterSprites = ['👽', '🤖', '😈', '👹', '🤖', '👻', '💀', '🐉', '⚡', '🔮', '🌀', '💥', '🎭', '👿', '☀️'];
            const sprite = monsterSprites[levelIndex % monsterSprites.length];

            // Update UI
            document.getElementById('current-level').textContent = levelIndex + 1;
            document.getElementById('level-title').textContent = `Level ${levelIndex + 1}: ${this.currentChallenge.monsterName}`;
            document.getElementById('level-description').textContent = this.currentChallenge.description;
            document.getElementById('monster-name').textContent = this.currentChallenge.monsterName;
            document.getElementById('bug-type').textContent = this.currentChallenge.bugType;
            document.querySelector('.monster-sprite').textContent = sprite;
            document.getElementById('monster-hp').textContent = this.currentMonsterHP;
            document.getElementById('monster-max-hp').textContent = this.maxMonsterHP;
            document.getElementById('code-input').value = this.currentChallenge.buggyCode;

            document.getElementById('hint-btn').disabled = false;
            document.getElementById('explain-btn').disabled = false;
            document.getElementById('give-up-btn').disabled = false;
            document.getElementById('attack-btn').disabled = false;

            document.getElementById('ai-explanation').style.display = 'none';

            this.updateMonsterHP();
            this.addLog(`âš”ï¸ Entered Level ${levelIndex + 1}: ${this.currentChallenge.monsterName}!`);
            this.hideFeedback();
            this.hideLoading();
        }
    }

    attachEventListeners() {
        document.getElementById('attack-btn').addEventListener('click', () => this.attack());
        document.getElementById('hint-btn').addEventListener('click', () => this.showAIHint());
        document.getElementById('explain-btn').addEventListener('click', () => this.explainBug());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetCode());
        document.getElementById('give-up-btn').addEventListener('click', () => this.giveUp());
        document.getElementById('next-level-btn').addEventListener('click', () => this.nextLevel());
        document.getElementById('continue-btn').addEventListener('click', () => this.nextLevel());
        document.getElementById('retry-btn').addEventListener('click', () => this.retryLevel());

        document.getElementById('difficulty-select').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.addLog(`âš™ï¸ Difficulty changed to ${this.difficulty.toUpperCase()}`);
        });

        document.getElementById('mode-select').addEventListener('change', async (e) => {
            this.gameMode = e.target.value;

            if (this.gameMode === 'custom') {
                document.getElementById('custom-upload-section').style.display = 'block';
                document.getElementById('normal-game-area').style.display = 'none';
            } else {
                document.getElementById('custom-upload-section').style.display = 'none';
                document.getElementById('normal-game-area').style.display = 'grid';
                this.resetGame();
                await this.loadLevel(0);
            }
        });

        document.getElementById('analyze-code-btn').addEventListener('click', () => this.analyzeCustomCode());
        document.getElementById('cancel-upload-btn').addEventListener('click', () => {
            document.getElementById('mode-select').value = 'normal';
            document.getElementById('mode-select').dispatchEvent(new Event('change'));
        });
    }

    async analyzeCustomCode() {
        const customCode = document.getElementById('custom-code-input').value.trim();
        const customIssues = document.getElementById('custom-code-issues').value.trim();

        if (!customCode) {
            alert('Please enter some code to analyze!');
            return;
        }

        try {
            this.showLoading();

            this.customBugs = await this.aiEngine.analyzeCustomCode(customCode, customIssues);

            if (this.customBugs.length === 0) {
                alert('No bugs found! Your code looks clean.');
                this.hideLoading();
                return;
            }

            this.customBugIndex = 0;
            this.currentLevel = 0;
            this.score = 0;
            this.streak = 0;
            this.playerHP = this.maxPlayerHP;

            document.getElementById('custom-upload-section').style.display = 'none';
            document.getElementById('normal-game-area').style.display = 'grid';

            this.hideLoading();

            this.addLog(`🤖 Gemini found ${this.customBugs.length} bug(s) in your code!`);
            this.addLog(`⚔️ Prepare to fix them all!`);

            await this.loadLevel(0);

        } catch (error) {
            this.hideLoading();
            alert('Failed to analyze code: ' + error.message);
        }
    }

    resetGame() {
        this.currentLevel = 0;
        this.playerHP = this.maxPlayerHP;
        this.score = 0;
        this.streak = 0;
        this.customBugs = [];
        this.customBugIndex = 0;
        this.currentChallenge = null; // Clear challenge
        this.updateUI();
        this.updatePlayerHP();
    }

    async attack() {
        const userCode = document.getElementById('code-input').value.trim();
        const correctCode = this.currentChallenge.correctCode.trim();

        this.showLoading();
        const isCorrect = this.checkCode(userCode, correctCode);
        const efficiency = this.calculateEfficiency(userCode, correctCode);

        if (isCorrect) {
            let damage = 25 + (efficiency * 25);
            if (this.hintsUsed === 0) {
                damage += 15;
            }

            const isCritical = Math.random() < 0.15;
            if (isCritical) {
                damage *= 2;
                this.addLog(`💥 CRITICAL HIT! ${Math.floor(damage)} damage!`, 'critical');
            } else {
                this.addLog(`⚔️ Attack hit! ${Math.floor(damage)} damage!`, 'damage');
            }

            this.currentMonsterHP = Math.max(0, this.currentMonsterHP - damage);
            this.updateMonsterHP();

            let points = Math.floor(damage * 10);
            if (this.hintsUsed > 0) {
                const penalty = this.hintsUsed * 50;
                points = Math.max(0, points - penalty);
                this.addLog(`âš ï¸ Hint penalty: -${penalty} points`);
            }

            this.score += points;
            this.streak++;
            this.updateUI();

            this.showFeedback(`🎯 Perfect fix! +${points} points!`, 'success');

            if (this.currentMonsterHP <= 0) {
                await this.levelComplete();
            }

            this.hideLoading();
        } else {
            const aiFeedback = await this.aiEngine.analyzePlayerCode(userCode, correctCode);
            const damage = 15 + Math.floor(Math.random() * 10);
            this.playerHP = Math.max(0, this.playerHP - damage);
            this.updatePlayerHP();

            this.addLog(`💔 Bug attacked back! Lost ${damage} HP!`, 'damage');

            if (aiFeedback) {
                this.showFeedback(`âŒ ${aiFeedback}`, 'error');
            } else {
                this.showFeedback('âŒ Code still has bugs! Try again!', 'error');
            }

            this.streak = 0;
            this.updateUI();

            if (this.playerHP <= 0) {
                this.gameOver();
            }

            this.hideLoading();
        }
    }

    async showAIHint() {
        this.showLoading();
        const hint = await this.aiEngine.getPersonalizedHint(
            this.currentChallenge.buggyCode,
            this.currentChallenge.bugType
        );
        this.hideLoading();
        this.showFeedback(`💡 AI Hint: ${hint}`, 'hint');
        this.hintsUsed++;
        this.addLog(`💡 Used an AI hint! (-50 points on completion)`);
        document.getElementById('hint-btn').disabled = true;
    }

    async explainBug() {
        this.showLoading();
        const explanation = await this.aiEngine.explainBug(
            this.currentChallenge.buggyCode,
            this.currentChallenge.correctCode,
            this.currentChallenge.bugType
        );
        this.hideLoading();

        const explainBox = document.getElementById('ai-explanation');
        document.getElementById('ai-explanation-content').innerHTML = explanation;
        explainBox.style.display = 'block';
        this.addLog('🧠 AI explained the bug!');
    }

    giveUp() {
        document.getElementById('code-input').value = this.currentChallenge.correctCode;
        this.gaveUp = true;

        document.getElementById('attack-btn').disabled = true;
        document.getElementById('hint-btn').disabled = true;
        document.getElementById('explain-btn').disabled = true;
        document.getElementById('give-up-btn').disabled = true;

        this.showFeedback('🏳️ Answer revealed! No points awarded for this level.', 'info');
        this.addLog('🏳️ Gave up! Answer revealed.');

        this.explainBug();

        this.currentMonsterHP = 0;
        this.updateMonsterHP();
        this.streak = 0;
        this.updateUI();

        setTimeout(() => {
            this.showGiveUpComplete();
        }, 1000);
    }

    showGiveUpComplete() {
        const levelText = this.gameMode === 'custom' 
            ? `Bug ${this.customBugIndex + 1}` 
            : `Level ${this.currentLevel + 1}`;
        this.addLog(`📖 ${levelText} completed (gave up - no rewards)`);
        document.getElementById('next-level-btn').style.display = 'block';
        document.getElementById('attack-btn').style.display = 'none';
    }

    checkCode(userCode, correctCode) {
        const normalize = (code) => code.replace(/\s+/g, '');
        return normalize(userCode) === normalize(correctCode);
    }

    calculateEfficiency(userCode, correctCode) {
        const userLines = userCode.split('\n').length;
        const correctLines = correctCode.split('\n').length;
        const lineDiff = Math.abs(userLines - correctLines);
        return Math.max(0, 1 - (lineDiff * 0.1));
    }

    resetCode() {
        document.getElementById('code-input').value = this.currentChallenge.buggyCode;
        this.addLog('🔄 Code reset to original');
        this.hideFeedback();
        document.getElementById('ai-explanation').style.display = 'none';
    }

    async levelComplete() {
        if (this.gaveUp) {
            return;
        }

        this.addLog(`🎉 ${this.currentChallenge.monsterName} defeated!`, 'heal');

        const heal = 30;
        this.playerHP = Math.min(this.maxPlayerHP, this.playerHP + heal);
        this.updatePlayerHP();
        this.addLog(`💚 Recovered ${heal} HP!`, 'heal');

        let bonus = 0;
        if (this.hintsUsed === 0) {
            bonus = 500;
        }

        this.showLoading();
        const celebration = await this.aiEngine.getCelebrationMessage(
            this.score,
            this.streak,
            this.currentLevel + 1
        );
        this.hideLoading();

        document.getElementById('victory-message').textContent = `You defeated the ${this.currentChallenge.monsterName}!`;

        let statsHTML = `
        <p>Damage Dealt: ${this.maxMonsterHP}</p>
        <p>Current Streak: ${this.streak}</p>`;

        if (this.hintsUsed > 0) {
            const hintPenalty = this.hintsUsed * 50;
            statsHTML += `<p>Hints Used: ${this.hintsUsed} (-${hintPenalty} points)</p>`;
        } else {
            statsHTML += `<p>No Hints Bonus: +${bonus} points! 🎉</p>`;
        }

        document.getElementById('victory-stats').innerHTML = statsHTML;
        document.getElementById('ai-feedback-box').innerHTML = `<p class="ai-celebration">ðŸ¤– ${celebration}</p>`;

        this.score += bonus;
        this.updateUI();

        document.getElementById('victory-modal').classList.add('show');
        document.getElementById('next-level-btn').style.display = 'block';
        document.getElementById('attack-btn').style.display = 'none';
    }

    nextLevel() {
        document.getElementById('victory-modal').classList.remove('show');
        document.getElementById('next-level-btn').style.display = 'none';
        document.getElementById('attack-btn').style.display = 'block';

        if (this.gameMode === 'custom') {
            this.customBugIndex++;
            this.loadLevel(this.customBugIndex);
        } else {
            // CRITICAL FIX: Calculate next level and log it
            const nextLevelIndex = this.currentLevel + 1;
            console.log(`â­ï¸ Moving to NEXT LEVEL: ${nextLevelIndex}`);
            console.log(`ðŸ“ Previous level was: ${this.currentLevel}`);
            
            // Load with the NEW level index
            this.loadLevel(nextLevelIndex);
        }
    }

    retryLevel() {
        document.getElementById('gameover-modal').classList.remove('show');
        this.playerHP = this.maxPlayerHP;
        this.updatePlayerHP();

        if (this.gameMode === 'custom') {
            this.loadLevel(this.customBugIndex);
        } else {
            this.loadLevel(this.currentLevel);
        }
    }

    gameOver() {
        this.addLog('ðŸ’€ Defeated by bugs!', 'damage');
        document.getElementById('gameover-modal').classList.add('show');
    }

    gameComplete() {
        let message = `ðŸŽŠ GAME COMPLETE! ðŸŽŠ\n\nFinal Score: ${this.score}\n`;

        if (this.score >= 7000) {
            message += '\nðŸ† RANK: LEGENDARY DEBUG MASTER! ðŸ†';
        } else if (this.score >= 4500) {
            message += '\nâ­ RANK: Expert Debugger!';
        } else if (this.score >= 2500) {
            message += '\nâœ¨ RANK: Skilled Bug Hunter';
        } else {
            message += '\nðŸ’ª RANK: Apprentice Coder';
        }

        message += `\n\nYou conquered all 15 levels on ${this.difficulty} difficulty!`;
        alert(message);
    }

    customGameComplete() {
        let message = `ðŸŽŠ ALL BUGS FIXED! ðŸŽŠ\n\nFinal Score: ${this.score}\n`;
        message += `\nYou fixed all ${this.customBugs.length} bugs in your custom code!`;
        message += `\n\nðŸŽ¯ Great job debugging!`;

        alert(message);

        if (confirm('Would you like to analyze more code?')) {
            document.getElementById('mode-select').value = 'custom';
            document.getElementById('custom-upload-section').style.display = 'block';
            document.getElementById('normal-game-area').style.display = 'none';
            document.getElementById('custom-code-input').value = '';
            document.getElementById('custom-code-issues').value = '';
        } else {
            document.getElementById('mode-select').value = 'normal';
            document.getElementById('mode-select').dispatchEvent(new Event('change'));
        }
    }

    updatePlayerHP() {
        const percentage = (this.playerHP / this.maxPlayerHP) * 100;
        document.querySelector('.player-hp').style.width = percentage + '%';
        document.getElementById('player-hp').textContent = this.playerHP;
    }

    updateMonsterHP() {
        const percentage = (this.currentMonsterHP / this.maxMonsterHP) * 100;
        document.querySelector('.monster-hp').style.width = percentage + '%';
        document.getElementById('monster-hp').textContent = Math.max(0, this.currentMonsterHP);
    }

    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('streak').textContent = this.streak;
    }

    addLog(message, type = '') {
        const logContent = document.getElementById('log-content');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        logContent.insertBefore(entry, logContent.firstChild);

        while (logContent.children.length > 10) {
            logContent.removeChild(logContent.lastChild);
        }
    }

    showFeedback(message, type) {
        const feedback = document.getElementById('feedback');
        feedback.textContent = message;
        feedback.className = `feedback ${type} show`;
    }

    hideFeedback() {
        document.getElementById('feedback').classList.remove('show');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new BugQuest();
});