import * as Phaser from "phaser";

class OverworldScene extends Phaser.Scene {
    player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
    cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    enterKey!: Phaser.Input.Keyboard.Key;

    ze!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
    zeRoute: { x: number; y: number }[] = [];
    zeRouteIndex = 0;
    zeState: "idle" | "working" = "idle";
    zeNextWorkAt = 0;
    zeWorkUntil = 0;
    zeLabel!: Phaser.GameObjects.Text;

    doorZone!: Phaser.GameObjects.Zone;
    hintText!: Phaser.GameObjects.Text;

    constructor() {
        super("Overworld");
    }

    create() {
        this.createTextures();

        // ===== BASE: GRAMA =====
        this.add.tileSprite(0, 0, 800, 600, "noiaGrass").setOrigin(0);

        // ===== ESTRADAS (CRUZ) =====
        // Estrada horizontal
        this.add.tileSprite(0, 280, 800, 64, "noiaRoad").setOrigin(0);
        // Estrada vertical
        this.add.tileSprite(368, 0, 64, 600, "noiaRoad").setOrigin(0);

        // ===== CALÇADA PREFEITURA =====
        // um “pátio” claro na área do prédio
        this.add.image(400, 210, "noiaPlaza").setDepth(1);

        // ===== PLACA DA CIDADE =====
        const sign = this.add.image(120, 120, "noiaSign").setDepth(3);
        this.add
            .text(88, 112, "Nóia Land", {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#000000",
            })
            .setDepth(4);

        // ===== ÁRVORES =====
        const tree1 = this.add.image(220, 420, "noiaTree").setDepth(2);
        const tree2 = this.add.image(680, 140, "noiaTree").setDepth(2);

        // ===== PREFEITURA =====
        const building = this.add.image(400, 180, "buildingTownHall");
        building.setDepth(3);

        // Porta
        this.doorZone = this.add.zone(400, 235, 40, 20);
        this.physics.add.existing(this.doorZone, true);

        // ===== PLAYER =====
        this.player = this.physics.add.sprite(120, 320, "player8");
        this.player.setCollideWorldBounds(true);
        this.player.setDepth(5);

        // ===== NPC: ZÉ PIPELINE =====
        this.ze = this.physics.add.sprite(520, 360, "npcWorker");
        this.ze.setCollideWorldBounds(true);
        this.ze.setDepth(5);

        this.zeLabel = this.add
            .text(this.ze.x - 22, this.ze.y - 28, "Zé Pipeline", {
                fontFamily: "monospace",
                fontSize: "10px",
                color: "#ffffff",
            })
            .setDepth(10);

        // rota em loop (retângulo na estrada + lado da praça)
        this.zeRoute = [
            { x: 520, y: 360 },
            { x: 640, y: 360 },
            { x: 640, y: 460 },
            { x: 520, y: 460 },
        ];

        this.zeNextWorkAt = this.time.now + 2000;

        // overlap porta
        this.physics.add.overlap(this.player, this.doorZone);

        // controles
        this.cursors = this.input.keyboard.createCursorKeys();
        this.enterKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ENTER
        );

        // dica
        this.hintText = this.add
            .text(16, 16, "", {
                fontFamily: "monospace",
                fontSize: "14px",
                color: "#ffffff",
            })
            .setScrollFactor(0)
            .setDepth(20);

        this.physics.world.setBounds(0, 0, 800, 600);
    }

    update() {
        const speed = 180;

        this.player.setVelocity(0);

        if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);

        if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

        const nearDoor = Phaser.Geom.Intersects.RectangleToRectangle(
            this.player.getBounds(),
            (this.doorZone as any).getBounds()
        );

        this.hintText.setText(
            nearDoor ? "Aperta ENTER pra entrar na Prefeitura" : ""
        );

        if (nearDoor && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
            this.scene.start("Interior");
        }

        this.updateZePipeline();
    }

    private updateZePipeline() {
        const now = this.time.now;

        this.zeLabel.setPosition(this.ze.x - 22, this.ze.y - 28);

        if (this.zeState === "working") {
            this.ze.setVelocity(0);
            this.ze.x += Math.sin(now / 40) * 0.3;

            if (now >= this.zeWorkUntil) {
                this.zeState = "idle";
                this.ze.setTint(0xffffff);
                this.zeNextWorkAt = now + 4000;
            }
            return;
        }

        if (now >= this.zeNextWorkAt) {
            this.zeState = "working";
            this.ze.setTint(0xff4d6d);
            this.zeWorkUntil = now + 2000;
            return;
        }

        const target = this.zeRoute[this.zeRouteIndex];
        const dx = target.x - this.ze.x;
        const dy = target.y - this.ze.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const speed = 80;

        if (dist < 6) {
            this.zeRouteIndex = (this.zeRouteIndex + 1) % this.zeRoute.length;
            this.ze.setVelocity(0);
        } else {
            this.ze.setVelocity((dx / dist) * speed, (dy / dist) * speed);
        }
    }

    private createTextures() {
        // ===== GRAMA (32x32) =====
        if (!this.textures.exists("noiaGrass")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // base
            g.fillStyle(0x1b5e20, 1);
            g.fillRect(0, 0, 32, 32);

            // variações
            g.fillStyle(0x2e7d32, 1);
            g.fillRect(0, 0, 16, 16);
            g.fillRect(16, 16, 16, 16);

            // manchas
            g.fillStyle(0x145214, 1);
            g.fillRect(4, 20, 6, 4);
            g.fillRect(20, 6, 4, 6);

            // pedrinhas
            g.fillStyle(0xa1887f, 1);
            g.fillRect(8, 8, 2, 2);
            g.fillRect(22, 24, 2, 2);

            g.generateTexture("noiaGrass", 32, 32);
            g.destroy();
        }

        // ===== ESTRADA (32x32) =====
        if (!this.textures.exists("noiaRoad")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // base terra
            g.fillStyle(0x8d6e63, 1);
            g.fillRect(0, 0, 32, 32);

            // variação
            g.fillStyle(0x7a5b52, 1);
            g.fillRect(0, 0, 16, 16);
            g.fillRect(16, 16, 16, 16);

            // pedras
            g.fillStyle(0x5d4037, 1);
            g.fillRect(6, 10, 3, 2);
            g.fillRect(20, 22, 2, 3);
            g.fillRect(14, 16, 2, 2);

            g.generateTexture("noiaRoad", 32, 32);
            g.destroy();
        }

        // ===== PRAÇA/CALÇADA (160x140) =====
        if (!this.textures.exists("noiaPlaza")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // base clara
            g.fillStyle(0xcfd8dc, 1);
            g.fillRect(0, 0, 160, 140);

            // borda
            g.lineStyle(2, 0x90a4ae, 1);
            g.strokeRect(1, 1, 158, 138);

            // ladrilhos
            g.fillStyle(0xb0bec5, 1);
            for (let y = 10; y < 140; y += 16) {
                for (let x = 10; x < 160; x += 16) {
                    g.fillRect(x, y, 2, 2);
                }
            }

            g.generateTexture("noiaPlaza", 160, 140);
            g.destroy();
        }

        // ===== PLACA (80x26) =====
        if (!this.textures.exists("noiaSign")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // madeira
            g.fillStyle(0xd7a86e, 1);
            g.fillRect(0, 0, 80, 26);

            // borda
            g.lineStyle(2, 0x8d6e63, 1);
            g.strokeRect(1, 1, 78, 24);

            // poste
            g.fillStyle(0x8d6e63, 1);
            g.fillRect(36, 26, 8, 10);

            g.generateTexture("noiaSign", 80, 36);
            g.destroy();
        }

        // ===== ÁRVORE (32x40) =====
        if (!this.textures.exists("noiaTree")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // copa
            g.fillStyle(0x2e7d32, 1);
            g.fillRect(4, 4, 24, 20);
            g.fillStyle(0x1b5e20, 1);
            g.fillRect(8, 8, 16, 16);

            // tronco
            g.fillStyle(0x6d4c41, 1);
            g.fillRect(14, 24, 4, 12);

            g.generateTexture("noiaTree", 32, 40);
            g.destroy();
        }

        // ===== PLAYER (16x16) =====
        if (!this.textures.exists("player8")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x111111, 1);
            g.fillRect(0, 0, 16, 16);
            g.fillStyle(0xf0c040, 1);
            g.fillRect(5, 2, 6, 6);
            g.fillStyle(0x7b2cbf, 1);
            g.fillRect(6, 8, 4, 6);
            g.fillStyle(0x000000, 1);
            g.fillRect(7, 4, 1, 1);
            g.generateTexture("player8", 16, 16);
            g.destroy();
        }

        // ===== NPC WORKER (16x16) =====
        if (!this.textures.exists("npcWorker")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x111111, 1);
            g.fillRect(0, 0, 16, 16);
            g.fillStyle(0xf0c040, 1);
            g.fillRect(5, 3, 6, 6);
            g.fillStyle(0xffd000, 1);
            g.fillRect(4, 2, 8, 3);
            g.fillStyle(0x00b4d8, 1);
            g.fillRect(6, 9, 4, 6);
            g.fillStyle(0x000000, 1);
            g.fillRect(7, 5, 1, 1);
            g.generateTexture("npcWorker", 16, 16);
            g.destroy();
        }

        // ===== PREFEITURA (64x64) =====
        if (!this.textures.exists("buildingTownHall")) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0x2c2c2c, 1);
            g.fillRect(0, 16, 64, 48);
            g.fillStyle(0x6b0f1a, 1);
            g.fillRect(0, 0, 64, 20);
            g.fillStyle(0x0a0a0a, 1);
            g.fillRect(28, 44, 8, 20);
            g.fillStyle(0x3a86ff, 1);
            g.fillRect(10, 28, 10, 10);
            g.fillRect(44, 28, 10, 10);
            g.generateTexture("buildingTownHall", 64, 64);
            g.destroy();
        }
    }
}

class InteriorScene extends Phaser.Scene {
    player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
    cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    escKey!: Phaser.Input.Keyboard.Key;

    constructor() {
        super("Interior");
    }

    create() {
        this.add.rectangle(400, 300, 800, 600, 0x111111);
        this.add.text(16, 16, "Prefeitura - Town Hall\nESC pra sair", {
            fontFamily: "monospace",
            fontSize: "14px",
            color: "#ffffff",
        });

        this.player = this.physics.add.sprite(400, 450, "player8");
        this.player.setCollideWorldBounds(true);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.escKey = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC
        );

        this.physics.world.setBounds(0, 0, 800, 600);
    }

    update() {
        const speed = 180;
        this.player.setVelocity(0);

        if (this.cursors.left?.isDown) this.player.setVelocityX(-speed);
        else if (this.cursors.right?.isDown) this.player.setVelocityX(speed);
        if (this.cursors.up?.isDown) this.player.setVelocityY(-speed);
        else if (this.cursors.down?.isDown) this.player.setVelocityY(speed);

        if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
            this.scene.start("Overworld");
        }
    }
}

export { OverworldScene, InteriorScene };