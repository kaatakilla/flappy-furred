let config = {
  renderer: Phaser.AUTO,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade',
    arcade: {
        gravity: { y: 400 },
        debug: false
    }
  },
  scene: {
    preload: preload,
    create: create,
    update: update
  }
};

let game = new Phaser.Game(config);
let bird;
let hasLanded = false;
let cursors;
let hasBumped = false;

let isGameStarted = false;
let messageToPlayer;

let savedMusicIndex = 0;


function preload () {
    //scenery
  this.load.image('background', 'assets/background.png');
  this.load.image('road', 'assets/road.png');
  this.load.image('column', 'assets/column.png');
  this.load.image('bird', 'assets/bird.png');
    
    //audios
    //1
  this.load.audio('fly', 'assets/fly.ogg');

  //start
  this.load.audio('start1', 'assets/start1.wav');
  this.load.audio('start2', 'assets/start2.wav');

    //bump
  this.load.audio('bump', 'assets/bump.wav');
  this.load.audio('uff', 'assets/uff.wav');

    //background loops
  this.load.audio('loop1', 'assets/loop1.wav');
  this.load.audio('loop2', 'assets/loop2.wav');
  this.load.audio('loop3', 'assets/loop3.wav');
  this.load.audio('loop4', 'assets/loop4.wav');
  this.load.audio('loop5', 'assets/loop5.wav');
    

  //finish audios
  this.load.audio('finishBell', 'assets/finishBell.wav');

  this.load.audio('finishA', 'assets/finishA.wav');
  this.load.audio('finishB', 'assets/finishB.wav');
  this.load.audio('finishC', 'assets/finishC.wav');
  this.load.audio('finishD', 'assets/finishD.wav');
  this.load.audio('finishE', 'assets/finishE.wav');


};


function create () {
    
    //reset states
     this.hasLanded = false;
  this.hasBumped = false;
  this.isGameStarted = false;
  let hasPlayedFinishSound = false;

    //background music options
    this.backgroundMusic = [
  this.sound.add('loop1', { loop: true }),
  this.sound.add('loop2', { loop: true }),
  this.sound.add('loop3', { loop: true }),
  this.sound.add('loop4', { loop: true }),
  this.sound.add('loop5', { loop: true })
];

    //play first music track
this.currentMusicIndex = savedMusicIndex;
this.backgroundMusic[this.currentMusicIndex].play();

    //function to switch music tracks
const switchMusic = () => {
  this.backgroundMusic[this.currentMusicIndex].stop();
  this.currentMusicIndex = (this.currentMusicIndex + 1) % this.backgroundMusic.length;
  this.backgroundMusic[this.currentMusicIndex].play();
};

    //finish sound options
 this.finishSounds = [
    this.sound.add('finishA'),
    this.sound.add('finishB'),
    this.sound.add('finishC'),
    this.sound.add('finishD'),
    this.sound.add('finishE')
  ];


  //finish bell sound
  this.finishBell = this.sound.add('finishBell');

  //bump sound
  this.bumpSound = this.sound.add('uff');

  //start options
  this.startSounds = [this.sound.add('start1'), this.sound.add('start2')];

  //scenery setup
  const background = this.add.image(0, 0, 'background').setOrigin(0, 0).setScale(1.4, 0.9).setDepth(0);
  const roads = this.physics.add.staticGroup();
  const topColumns = this.physics.add.staticGroup({
    key: 'column',
    repeat: 1,
    setXY: {x: 220, y: -40, stepX: 340}
  });

  topColumns.children.iterate(column => {
  column.setScale(0.6).refreshBody();   // make top columns smaller
});

  const bottomColumns = this.physics.add.staticGroup({
    key: 'column',
    repeat: 1,
    setXY: { x: 400, y: 480, stepX: 350 },
  });
  const road = roads.create(400, 548, 'road').setScale(1.1, 0.6).refreshBody();
  bottomColumns.children.iterate(column => {
  column.setScale(0.4).refreshBody();   // make bottom columns smaller
});

    //bird setup
  bird = this.physics.add.sprite(10, 100, 'bird').setOrigin(0.5, 0.9).setScale(0.04).setDepth(10);
  bird.setBounce(0.2);
  bird.setCollideWorldBounds(true);
  bird.setVelocity(0, 0);
  bird.body.allowGravity = false; 

  bird.setInteractive();
bird.on('pointerdown', () => {
  switchMusic(); 
});
  
    // bird collisions
  this.physics.add.overlap(bird, road, () =>
    {
        if (isGameStarted) hasLanded = true} , null, this);
  this.physics.add.collider(bird, road);

  this.physics.add.overlap(bird, topColumns, () => {
  if (isGameStarted) hasBumped = true;
}, null, this);
  this.physics.add.overlap(bird, bottomColumns, () => {
  if (isGameStarted) hasBumped = true;
}, null, this);
  this.physics.add.collider(bird, topColumns);
  this.physics.add.collider(bird, bottomColumns);
  
    //input setup
  cursors = this.input.keyboard.createCursorKeys();
 spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    //initial message to player
  messageToPlayer = this.add.text(400, 550, 'SPACE OUT TO START', {
  fontFamily: '"VT323", monospace',
  fontSize: '25px',
  color: '#00ff00',
  backgroundColor: '#000000'
}).setOrigin(0.5, 0.5);

    //retry button
const retryBtn = this.add.text(662, 20, '>> RETRY <<', {
  fontFamily: '"VT323", monospace',
  fontSize: '26px',
  color: '#00ff00',
  backgroundColor: '#000000'
}).setInteractive();

    //restart game on retry button click
retryBtn.on('pointerdown', () => {
  
  hasLanded = false;
  hasBumped = false;
  isGameStarted = false;
 
  this.currentMusicIndex = savedMusicIndex;
  this.backgroundMusic[this.currentMusicIndex].stop(); 
  this.scene.restart();

});

};




function update () {
 
    // Start the game on space key press
if (Phaser.Input.Keyboard.JustDown(spaceKey) && !isGameStarted) {
  isGameStarted = true;
  messageToPlayer.text = '>>PRESS SPACE TO SPACE OUT>>';
  bird.body.allowGravity = true;
  bird.setVelocityY(-180);
  if (!this.gameStartedSoundPlayed) {
  const idx = Phaser.Math.Between(0, this.startSounds.length - 1);
  this.startSounds[idx].play();
  this.gameStartedSoundPlayed = true;
};
};

  // Move bird upwards
  if (spaceKey.isDown && isGameStarted && !hasLanded && !hasBumped) {
  bird.setVelocityY(-180);
  this.sound.play('fly');
};

  // Move bird right if game started and it hasn't landed on or bumped into something
  if(isGameStarted && (!hasLanded || !hasBumped)) {
    bird.body.velocity.x = 50;
  } else {
    bird.body.velocity.x = 0;
  };

  // crash handling
  if(hasLanded || hasBumped) {
    this.bumpSound.play();
    messageToPlayer.text = 'TOO CRASHED OUT! TRY AGAIN!';
  };

    // finish line handling
  if(bird.x > 750) {
    bird.setVelocityY(40);
    messageToPlayer.text = 'CONGRATS! YOU MADE IT ACROSS WEIRDTOWN!';

    const randIdx = Phaser.Math.Between(0, this.finishSounds.length - 1);
     

    this.finishBell.play().once('complete', () => {
        this.finishSounds[randIdx].play();
        
});

}
}
