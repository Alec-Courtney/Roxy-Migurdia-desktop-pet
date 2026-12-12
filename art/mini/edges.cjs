'use strict';

// The wall and sill are the actual screen boundaries. The x registrations on
// the side sheets align the fingers, not the changing width of the hat. On
// the bottom sheets the registrations follow the elbows and the face axis.
const marks = {
  day: {
    sideX: [348,741,1133,348,740,1133,349,741,1133],
    sideY: [228,222,222,636,642,642,1055,1055,1062],
    sideScale: .88,
    sillX: [216,612,1018,202,610,1020,208,613,1015],
    sillY: [359,359,360,777,778,778,1198,1200,1199],
    sillScale: .855
  },
  cape: {
    sideX: [349,741,1134,350,742,1134,350,742,1135],
    sideY: [228,222,222,636,642,642,1055,1055,1062],
    sideScale: .87,
    sillX: [216,612,1018,202,610,1020,208,613,1015],
    sillY: [359,359,360,777,778,778,1198,1200,1199],
    sillScale: .855
  },
  night: {
    sideX: [294,720,1105,350,720,1106,350,721,1106],
    sideY: [195,195,195,613,613,613,1030,1030,1030],
    sideScale: .885,
    sillX: [213,605,1010,204,608,1011,202,608,1013],
    sillY: [346,346,345,755,755,755,1183,1183,1183],
    sillScale: .75
  }
};

const sideNames = ['peek','cling','eyes','lean','wave','wink','hush','giggle','shy'];
const sillNames = ['peek','palms','cheeks','eyes','wave','laugh','drowsy','sleep','wake'];
const jumpNames = ['gather','spring','land'];
const hopAnchor = [211,597,1011];

// All idle actions including blink start and finish on the exact same pose.
// Primary gestures are also invoked by pointer dwell. No renderer rescaling.
const timelines = {
  left: {
    enter: [
      ['front',90],['gather',145],['out',90,47,-73],['out',80,168,-108],
      ['out',80,225,-73],['peek',255,0],['shy',135],['cling',140],
      ['hush',370],['giggle',215],['cling',130]
    ],
    wave: [
      ['cling',95],['shy',155],['lean',120],['hush',470],['giggle',340],
      ['hush',145],['eyes',95],['cling',110]
    ],
    rest: [
      ['cling',95],['eyes',135],['shy',230],['peek',385,0],['peek',260,9,13],
      ['shy',130],['lean',160],['wave',260],['cling',135]
    ],
    exit: [
      ['cling',95],['shy',135],['peek',140,5],['in',85,187,-45],['in',90,98,-100],
      ['in',80,23,-68],['land',195],['gather',90],['front',140]
    ]
  },
  right: {
    enter: [
      ['front',90],['gather',140],['out',85,47,-73],['out',80,163,-108],
      ['out',80,228,-80],['peek',205,0],['shy',115],['lean',115],
      ['wave',150],['wink',235],['cling',130]
    ],
    wave: [
      ['cling',95],['eyes',100],['lean',140],['wave',165],['wink',245],
      ['wave',180],['wink',210],['lean',110],['cling',125]
    ],
    rest: [
      ['cling',110],['shy',245],['peek',190,9,15],['peek',500,0],['shy',190],
      ['eyes',100],['lean',325],['cling',125]
    ],
    exit: [
      ['cling',95],['lean',120],['wink',155],['peek',135,6],['in',80,190,-40],
      ['in',85,128,-104],['in',85,29,-63],['land',200],['gather',90],['front',140]
    ]
  },
  bottom: {
    enter: [
      ['front',95],['gather',150],['out',105,0,-66],['land',135],['palms',110,0,85],
      ['peek',175,0,84],['peek',210],['palms',150],['eyes',115],['cheeks',135]
    ],
    wave: [
      ['cheeks',105],['eyes',115],['wave',165],['laugh',220],['wave',145],
      ['laugh',185],['wave',160],['cheeks',120]
    ],
    rest: [
      ['cheeks',125],['eyes',280],['drowsy',640],['sleep',2250],
      ['drowsy',345],['wake',365],['eyes',130],['cheeks',150]
    ],
    exit: [
      ['cheeks',105],['wake',175],['palms',125],['peek',125,0,93],['in',95,0,49],
      ['in',100,0,-87],['in',80,0,-52],['land',215],['gather',90],['front',140]
    ]
  }
};
for (const [edge, sequence] of Object.entries(timelines)) {
  const hold = edge === 'bottom' ? 'cheeks' : 'cling';
  sequence.blink = [[hold,85],['eyes',150],[hold,105]];
}

module.exports = { marks, sideNames, sillNames, jumpNames, hopAnchor, timelines };
