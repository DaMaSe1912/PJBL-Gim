const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');

        const game = {
            state: 'menu', // menu, playing, gameOver
            score: 0,
            health: 5,
            maxHealth: 5,
            player: {
                x: 375,
                y: 500,
                width: 50,
                height: 50,
                speed: 5,
                baseSpeed: 5
            },
            bullets: [],
            enemies: [],
            explosions: [],
            particles: [],
            keys: {},
            lastEnemySpawn: 0,
            enemySpawnRate: 1500,
            skills: {
                healing: { ready: false, active: false, kills: 0, duration: 0, key: '1' },
                tripleShot: { ready: false, active: false, kills: 0, duration: 0, key: '2' },
                speedBoost: { ready: false, active: false, kills: 0, duration: 0, key: '3' },
                shield: { ready: false, active: false, kills: 0, duration: 0, key: '4' }
            },

            init() {
                this.setupEventListeners();
                this.updateHUD();
                this.updateSkillsBar();
            },

            setupEventListeners() {
                document.addEventListener('keydown', (e) => {
                    if (this.state !== 'playing') return;
                    
                    this.keys[e.key] = true;
                    
                    if (e.key === ' ') {
                        e.preventDefault();
                        this.shootBullet();
                    }

                    // Skill activation
                    if (e.key === '1') this.activateSkill('healing');
                    if (e.key === '2') this.activateSkill('tripleShot');
                    if (e.key === '3') this.activateSkill('speedBoost');
                    if (e.key === '4') this.activateSkill('shield');
                });

                document.addEventListener('keyup', (e) => {
                    this.keys[e.key] = false;
                });
            },

            start() {
                this.state = 'playing';
                document.getElementById('menu').classList.add('hidden');
                this.gameLoop();
            },

            restart() {
                this.score = 0;
                this.health = this.maxHealth;
                this.player = {
                    x: 375,
                    y: 500,
                    width: 50,
                    height: 50,
                    speed: 5,
                    baseSpeed: 5
                };
                this.bullets = [];
                this.enemies = [];
                this.explosions = [];
                this.particles = [];
                this.lastEnemySpawn = 0;
                this.skills = {
                    healing: { ready: false, active: false, kills: 0, duration: 0, key: '1' },
                    tripleShot: { ready: false, active: false, kills: 0, duration: 0, key: '2' },
                    speedBoost: { ready: false, active: false, kills: 0, duration: 0, key: '3' },
                    shield: { ready: false, active: false, kills: 0, duration: 0, key: '4' }
                };
                
                document.getElementById('gameOver').classList.add('hidden');
                this.updateHUD();
                this.updateSkillsBar();
                this.start();
            },

            shootBullet() {
                const p = this.player;
                if (this.skills.tripleShot.active) {
                    this.bullets.push(
                        { x: p.x + 15, y: p.y, width: 4, height: 15, speed: 7 },
                        { x: p.x + 23, y: p.y, width: 4, height: 15, speed: 7 },
                        { x: p.x + 31, y: p.y, width: 4, height: 15, speed: 7 }
                    );
                } else {
                    this.bullets.push({
                        x: p.x + 23,
                        y: p.y,
                        width: 4,
                        height: 15,
                        speed: 7
                    });
                }
            },

            activateSkill(skillName) {
                const skill = this.skills[skillName];
                if (!skill.ready || skill.active) return;

                skill.ready = false;
                skill.kills = 0;

                if (skillName === 'healing') {
                    this.health = Math.min(this.health + 2, this.maxHealth);
                    this.updateHUD();
                    this.createHealEffect();
                } else {
                    skill.active = true;
                    skill.duration = 5000; // 5 seconds

                    if (skillName === 'speedBoost') {
                        this.player.speed = this.player.baseSpeed * 2;
                    }

                    this.updateActiveSkillIndicator();
                }

                this.updateSkillsBar();
            },

            createHealEffect() {
                for (let i = 0; i < 20; i++) {
                    this.particles.push({
                        x: this.player.x + 25,
                        y: this.player.y + 25,
                        vx: (Math.random() - 0.5) * 4,
                        vy: (Math.random() - 0.5) * 4,
                        color: '#10b981',
                        life: 1
                    });
                }
            },

            updateActiveSkillIndicator() {
                const indicator = document.getElementById('activeSkillIndicator');
                const activeSkills = [];
                
                if (this.skills.tripleShot.active) activeSkills.push('🔥 TRIPLE SHOT');
                if (this.skills.speedBoost.active) activeSkills.push('⚡ SPEED BOOST');
                if (this.skills.shield.active) activeSkills.push('🛡️ SHIELD');

                if (activeSkills.length > 0) {
                    indicator.textContent = activeSkills.join(' | ');
                    indicator.classList.remove('hidden');
                } else {
                    indicator.classList.add('hidden');
                }
            },

            spawnEnemy() {
                const x = Math.random() * (canvas.width - 40);
                this.enemies.push({
                    x,
                    y: -40,
                    width: 40,
                    height: 40,
                    speed: 2 + Math.random() * 2
                });
            },

            createExplosion(x, y) {
                this.explosions.push({
                    x, y,
                    radius: 5,
                    maxRadius: 30,
                    alpha: 1
                });

                // Add particles
                for (let i = 0; i < 15; i++) {
                    this.particles.push({
                        x, y,
                        vx: (Math.random() - 0.5) * 6,
                        vy: (Math.random() - 0.5) * 6,
                        color: Math.random() > 0.5 ? '#fbbf24' : '#f97316',
                        life: 1
                    });
                }
            },

            update(timestamp) {
                if (this.state !== 'playing') return;

                const p = this.player;

                // Update skills duration
                Object.keys(this.skills).forEach(skillName => {
                    const skill = this.skills[skillName];
                    if (skill.active && skill.duration > 0) {
                        skill.duration -= 16;
                        if (skill.duration <= 0) {
                            skill.active = false;
                            if (skillName === 'speedBoost') {
                                this.player.speed = this.player.baseSpeed;
                            }
                            this.updateActiveSkillIndicator();
                        }
                    }
                });

                // Move player
                if (this.keys['ArrowLeft'] && p.x > 0) p.x -= p.speed;
                if (this.keys['ArrowRight'] && p.x < canvas.width - p.width) p.x += p.speed;
                if (this.keys['ArrowUp'] && p.y > canvas.height / 2) p.y -= p.speed;
                if (this.keys['ArrowDown'] && p.y < canvas.height - p.height) p.y += p.speed;

                // Spawn enemies
                if (timestamp - this.lastEnemySpawn > this.enemySpawnRate) {
                    this.spawnEnemy();
                    this.lastEnemySpawn = timestamp;
                }

                // Update bullets
                this.bullets = this.bullets.filter(bullet => {
                    bullet.y -= bullet.speed;
                    return bullet.y > -bullet.height;
                });

                // Update enemies
                this.enemies = this.enemies.filter(enemy => {
                    enemy.y += enemy.speed;

                    // Check collision with player
                    if (
                        enemy.x < p.x + p.width &&
                        enemy.x + enemy.width > p.x &&
                        enemy.y < p.y + p.height &&
                        enemy.y + enemy.height > p.y
                    ) {
                        this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                        
                        if (!this.skills.shield.active) {
                            this.health--;
                            this.updateHUD();
                            
                            if (this.health <= 0) {
                                this.gameOver();
                            }
                        }
                        
                        return false;
                    }

                    return enemy.y < canvas.height + enemy.height;
                });

                // Check bullet-enemy collisions
                this.bullets.forEach((bullet, bIndex) => {
                    this.enemies.forEach((enemy, eIndex) => {
                        if (
                            bullet.x < enemy.x + enemy.width &&
                            bullet.x + bullet.width > enemy.x &&
                            bullet.y < enemy.y + enemy.height &&
                            bullet.y + bullet.height > enemy.y
                        ) {
                            this.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                            this.bullets.splice(bIndex, 1);
                            this.enemies.splice(eIndex, 1);
                            
                            this.score += 10;
                            this.updateHUD();

                            // Update all skills counters
                            Object.keys(this.skills).forEach(skillName => {
                                const skill = this.skills[skillName];
                                if (!skill.ready) {
                                    skill.kills++;
                                    if (skill.kills >= 10) {
                                        skill.ready = true;
                                    }
                                }
                            });
                            
                            this.updateSkillsBar();
                        }
                    });
                });

                // Update explosions
                this.explosions = this.explosions.filter(exp => {
                    exp.radius += 2;
                    exp.alpha -= 0.05;
                    return exp.alpha > 0;
                });

                // Update particles
                this.particles = this.particles.filter(p => {
                    p.x += p.vx;
                    p.y += p.vy;
                    p.life -= 0.02;
                    return p.life > 0;
                });
            },

            draw() {
                // Clear canvas
                ctx.fillStyle = '#0a0e27';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                // Draw stars
                ctx.fillStyle = 'white';
                for (let i = 0; i < 50; i++) {
                    const x = (i * 137.5) % canvas.width;
                    const y = (i * 217.3 + Date.now() * 0.05) % canvas.height;
                    ctx.fillRect(x, y, 2, 2);
                }

                // Draw player
                ctx.save();
                ctx.translate(this.player.x + this.player.width / 2, this.player.y + this.player.height / 2);

                if (this.skills.shield.active) {
                    ctx.strokeStyle = '#3b82f6';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.arc(0, 0, 35, 0, Math.PI * 2);
                    ctx.stroke();
                }

                let planeColor = '#4ade80';
                if (this.skills.tripleShot.active) planeColor = '#fbbf24';
                if (this.skills.speedBoost.active) planeColor = '#a855f7';
                if (this.skills.shield.active) planeColor = '#3b82f6';

                ctx.shadowColor = planeColor;
                ctx.shadowBlur = this.skills.tripleShot.active || this.skills.speedBoost.active || this.skills.shield.active ? 20 : 0;

                ctx.fillStyle = planeColor;
                ctx.beginPath();
                ctx.moveTo(0, -25);
                ctx.lineTo(-15, 25);
                ctx.lineTo(0, 15);
                ctx.lineTo(15, 25);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = planeColor;
                ctx.fillRect(-20, 0, 10, 15);
                ctx.fillRect(10, 0, 10, 15);

                ctx.restore();

                // Draw bullets
                ctx.fillStyle = this.skills.tripleShot.active ? '#fbbf24' : '#fbbf24';
                this.bullets.forEach(bullet => {
                    ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
                });

                // Draw enemies
                this.enemies.forEach(enemy => {
                    ctx.save();
                    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.moveTo(0, 20);
                    ctx.lineTo(-15, -20);
                    ctx.lineTo(0, -10);
                    ctx.lineTo(15, -20);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                });

                // Draw explosions
                this.explosions.forEach(exp => {
                    ctx.save();
                    ctx.globalAlpha = exp.alpha;
                    ctx.fillStyle = '#fbbf24';
                    ctx.beginPath();
                    ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#f97316';
                    ctx.beginPath();
                    ctx.arc(exp.x, exp.y, exp.radius * 0.6, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });

                // Draw particles
                this.particles.forEach(p => {
                    ctx.save();
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });
            },

            updateHUD() {
                document.getElementById('score').textContent = `Score: ${this.score}`;
                
                const healthBar = document.getElementById('healthBar');
                healthBar.innerHTML = '';
                for (let i = 0; i < this.maxHealth; i++) {
                    const heart = document.createElement('div');
                    heart.className = i < this.health ? 'heart' : 'heart empty';
                    healthBar.appendChild(heart);
                }
            },

            updateSkillsBar() {
                const skillsBar = document.getElementById('skillsBar');
                skillsBar.innerHTML = '';

                const skillData = {
                    healing: { name: 'Healing', icon: '💊' },
                    tripleShot: { name: 'Triple Shot', icon: '🔥' },
                    speedBoost: { name: 'Speed', icon: '⚡' },
                    shield: { name: 'Shield', icon: '🛡️' }
                };

                Object.keys(this.skills).forEach(skillName => {
                    const skill = this.skills[skillName];
                    const data = skillData[skillName];
                    
                    const skillDiv = document.createElement('div');
                    skillDiv.className = 'skill';
                    if (skill.ready) skillDiv.classList.add('ready');
                    if (skill.active) skillDiv.classList.add('active');
                    
                    skillDiv.innerHTML = `
                        <div class="skill-key">${skill.key}</div>
                        <div class="skill-name">${data.icon} ${data.name}</div>
                        <div class="skill-counter">${skill.ready ? 'READY!' : `${skill.kills}/10`}</div>
                    `;
                    
                    skillsBar.appendChild(skillDiv);
                });
            },

            gameOver() {
                this.state = 'gameOver';
                document.getElementById('finalScore').textContent = this.score;
                document.getElementById('gameOver').classList.remove('hidden');
            },

            gameLoop(timestamp) {
                this.update(timestamp);
                this.draw();
                
                if (this.state === 'playing') {
                    requestAnimationFrame((ts) => this.gameLoop(ts));
                }
            }
        };

        game.init();