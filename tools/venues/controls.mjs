// Serialize the reviewed metre coordinates for inclusion as a classic script.
export function controls(axes) {
  const lines=[
    '"use strict";','',
    '// B-spline controls in metres. The three leading numbers are peak lateral',
    '// offset (m), asymmetry and curl of B, measured toward the marked shore.',
    'SeaRace.axes = Object.freeze({'
  ];
  for (const [id,[amplitude,skew,curl,points]] of Object.entries(axes)) {
    if(!/^[a-z]+$/.test(id)||points.length<10||points.length>32||
      ![amplitude,skew,curl,...points.flat()].every(Number.isFinite)||
      points.some(p=>p.length!==2))throw Error("Invalid control cage "+id);
    lines.push('  '+id+': ['+[amplitude,skew,curl].join(', ')+', [');
    for(let i=0;i<points.length;i+=6)
      lines.push('    '+points.slice(i,i+6).map(p=>JSON.stringify(p)).join(', ')+',');
    lines.push('  ]],');
  }
  return lines.join('\n')+'\n});\n';
}
