(function() {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let width, height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const lines = [];
    const NUM_LINES = 50;

    class Line {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.length = 80 + Math.random() * 1;

            // Angles : vertical, oblique 45°, oblique -45°, ou horizontal léger
            const angleOptions = [
                Math.PI / 2,                // vertical
                Math.PI / 4 + (Math.random() - 0.5) * 0.6,
                3 * Math.PI / 4 + (Math.random() - 0.5) * 0.3,
                Math.PI / 6,                // oblique douce
                5 * Math.PI / 6
            ];
            this.angle = angleOptions[Math.floor(Math.random() * angleOptions.length)];

            this.speed = 0.6 + Math.random() * 1.2;
            this.opacity = 0.2 + Math.random() * 0.35;
            this.color = Math.random() > 0.5 ? 'green' : 'orange';
            this.lineWidth = 1.5 + Math.random() * 2.5;

            // Pour le changement de direction aléatoire
            this.turnTimer = 0;
            this.turnInterval = 100 + Math.random() * 200;
        }

        update() {
            // Déplacement
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;

            // Changement de direction aléatoire (pour plus de vie)
            this.turnTimer++;
            if (this.turnTimer > this.turnInterval) {
                this.turnTimer = 0;
                this.turnInterval = 100 + Math.random() * 250;
                // Légère déviation
                this.angle += (Math.random() - 0.5) * 0.4;
                // On garde l'angle dans des valeurs cohérentes (évite horizontal pur)
                if (this.angle < 0.2) this.angle = 0.2;
                if (this.angle > Math.PI - 0.2) this.angle = Math.PI - 0.2;
            }

            // Rebond ou réapparition de l'autre côté
            const margin = this.length + 20;
            if (this.x < -margin) this.x = width + margin;
            if (this.x > width + margin) this.x = -margin;
            if (this.y < -margin) this.y = height + margin;
            if (this.y > height + margin) this.y = -margin;
        }

        draw() {
            const color = this.color === 'green'
                ? `rgba(93, 158, 122, ${this.opacity})`
                : `rgba(216, 138, 42, ${this.opacity})`;

            const endX = this.x + Math.cos(this.angle) * this.length;
            const endY = this.y + Math.sin(this.angle) * this.length;

            // Ombre légère (glow)
            ctx.shadowColor = this.color === 'green' ? 'rgba(93,158,122,0.15)' : 'rgba(216,138,42,0.15)';
            ctx.shadowBlur = 12;

            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(endX, endY);
            ctx.strokeStyle = color;
            ctx.lineWidth = this.lineWidth;
            ctx.stroke();

            // Réinitialiser l'ombre
            ctx.shadowBlur = 0;

            // Petit point à l'extrémité pour plus de style
            ctx.beginPath();
            ctx.arc(endX, endY, 2, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
    }

    function initLines() {
        lines.length = 0;
        for (let i = 0; i < NUM_LINES; i++) {
            lines.push(new Line());
        }
    }

    // Grille légère
    function drawGrid() {
        ctx.strokeStyle = 'rgba(255,255,255,0.025)';
        ctx.lineWidth = 0.5;
        const step = 70;
        for (let x = 0; x <= width; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y <= height; y += step) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        drawGrid();

        lines.forEach(line => {
            line.update();
            line.draw();
        });

        requestAnimationFrame(animate);
    }

    initLines();
    animate();

    window.addEventListener('resize', function() {
        resize();
        initLines();
    });
})();