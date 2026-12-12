'use strict';

// Exposure times are in milliseconds. Longer holds keep the drawings legible
// at taskbar scale without synthesising intermediate faces or costumes.
(() => {
  const actions = {
    blink: [['blink', 145]],
    look: [['blink', 90], ['look', 1080], ['blink', 110]],
    wave: [['hello', 160], ['wave', 230], ['laugh', 190], ['wave', 240], ['hello', 145]],
    hat: [['hello', 135], ['touch', 220], ['hat', 670], ['touch', 165], ['hello', 125]],
    braid: [['blink', 125], ['braid', 1150], ['blink', 165]],
    stretch: [['blink', 215], ['stretch', 1250], ['shy', 350], ['blink', 180]],
    coquettish: [['hello', 160], ['shy', 820], ['laugh', 320], ['hello', 145]],
    sit: [['blink', 145], ['sit', 1480], ['sitWave', 560], ['sit', 1250], ['blink', 145]],
    nap: [['blink', 190], ['sit', 630], ['doze', 3400], ['sit', 800], ['blink', 180]],
    practice: [['ready', 150], ['wand', 500], ['raise', 780], ['wand', 450], ['blink', 140]],
    water: [['ready', 130], ['wand', 370], ['raise', 550], ['cast', 820], ['wand', 330], ['blink', 150]],
    storm: [['ready', 150], ['wand', 350], ['cast', 460], ['raise', 1970], ['wand', 480], ['blink', 150]]
  };
  // Contact, plant and passing poses follow each raised knee. The alternate
  // long stride belongs in the next cycle, never adjacent to another contact.
  const gait = [
    'liftFoot', 'stride', 'land', 'pass', 'knee', 'step', 'plant', 'pass',
    'liftFoot', 'reach', 'land', 'pass', 'knee', 'step', 'plant', 'pass'
  ];

  function reaction(x, y, outfit) {
    if (y < (outfit === 'night' ? .625 : .52)) return 'hat';
    if (x > .65 && y > .6) return 'braid';
    if (y < .79) return 'coquettish';
    return 'wave';
  }

  // Each block includes all five quiet gestures, a rest and two opportunities
  // to wander. Only every other block includes a brief staff appearance.
  function routine(wander, block, random = Math.random) {
    const deck = ['wave', 'hat', 'look', 'braid', 'stretch', block % 2 ? 'nap' : 'sit'];
    if (block % 2 === 0) deck.push('practice');
    for (let i=deck.length-1;i>0;i--) {
      const j = Math.floor(random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    if (wander) {
      deck.splice(1,0,'walk');
      deck.splice(5,0,'walk');
    }
    return deck;
  }

  const motion = { actions, gait, reaction, routine };
  if (typeof module !== 'undefined') module.exports = motion;
  else window.petMotion = motion;
})();
