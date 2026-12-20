// Batch architectural details by geometry so repeated columns and windows share draw calls.
/** Build the miniature campus in local coordinates around the central rotunda. */
export function campus(T) {
  const group = new T.Group(),
    batches = new Map(),
    tau = Math.PI * 2;
  const stone = 0xcfdaff,
    trim = 0xf5f5ff,
    wall = 0x6676c8,
    shade = 0x303875,
    night = 0x101940,
    roof = 0x2446aa,
    gold = 0xffbe74;
  const box = new T.BoxGeometry(),
    round = new T.CylinderGeometry(1, 1, 1, 48),
    column = new T.CylinderGeometry(1, 1, 1, 12),
    tip = new T.ConeGeometry(1, 1, 12),
    globe = new T.SphereGeometry(1, 24, 14);
  const dome = new T.SphereGeometry(1, 48, 18, 0, tau, 0, Math.PI / 2);
  const pediment = new T.Shape();
  pediment.moveTo(-0.5, 0);
  pediment.lineTo(0, 1);
  pediment.lineTo(0.5, 0);
  pediment.closePath();
  const triangle = new T.ExtrudeGeometry(pediment, {
    depth: 1,
    bevelEnabled: false,
  });
  function part(geo, x, y, z, w, h, d, color, lit = false, ry = 0, rz = 0) {
    const key = geo.uuid + lit;
    if (!batches.has(key)) batches.set(key, { geo, lit, items: [] });
    const node = new T.Object3D();
    node.position.set(x, y, z);
    node.rotation.set(0, ry, rz);
    node.scale.set(w, h, d);
    node.updateMatrix();
    batches.get(key).items.push([node.matrix, new T.Color(color)]);
  }
  const block = (...v) => part(box, ...v);
  const layer = (y, r, h, c, lit = false) =>
    part(round, 0, y, 0, r, h, r, c, lit);
  const bulb = (x, y, z, r, c) => part(globe, x, y, z, r, r, r, c, true);
  // Levitation platform with stepped chrome bands and recessed luminous seams.
  for (const [y, r, h, c, lit] of [
    [-1.32, 1.57, 0.09, roof],
    [-1.25, 1.82, 0.08, 0x9986ff, true],
    [-1.14, 1.98, 0.17, night],
    [-1.04, 2.04, 0.045, 0x82dbff, true],
    [-0.97, 2.07, 0.1, wall],
    [-0.895, 2.08, 0.05, trim],
    [-0.855, 2, 0.036, shade],
    [-0.83, 1.91, 0.03, 0x5066a9],
  ])
    layer(y, r, h, c, lit);
  for (let n = 0; n < 96; n++) {
    const a = (n * tau) / 96;
    part(
      box,
      1.982 * Math.sin(a),
      -1.14,
      1.982 * Math.cos(a),
      0.024,
      0.105,
      0.012,
      n % 4 ? wall : 0xacdcff,
      n % 4 === 0,
      a,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 1.05;
    block(x, -0.355, -0.13, 1.07, 0.87, 0.83, wall);
    for (const y of [-0.76, -0.34, 0.06, 0.14])
      block(x, y, -0.13, 1.14, 0.055, 0.91, stone);
    block(x, 0.21, -0.13, 1.09, 0.12, 0.87, roof);
    for (let n = 0; n < 6; n++) {
      const px = side * (0.65 + n * 0.17);
      block(px, -0.345, 0.31, 0.036, 0.78, 0.054, stone);
      if (n === 5) continue;
      for (let j = 0; j < 2; j++) {
        const py = -0.55 + j * 0.39;
        block(px + side * 0.084, py, 0.294, 0.115, 0.272, 0.045, night);
        block(
          px + side * 0.084,
          py,
          0.322,
          0.079,
          0.203,
          0.012,
          (n + j) % 3 ? 0xffd598 : 0x89bcff,
          true,
        );
        block(px + side * 0.084, py + 0.04, 0.336, 0.095, 0.013, 0.014, shade);
      }
    }
    for (let n = 0; n < 4; n++)
      for (let j = 0; j < 2; j++) {
        const z = -0.43 + n * 0.2;
        block(side * 1.593, -0.54 + j * 0.39, z, 0.023, 0.24, 0.1, night);
        block(
          side * 1.608,
          -0.54 + j * 0.39,
          z,
          0.011,
          0.19,
          0.068,
          n % 2 ? 0x82bcff : gold,
          true,
        );
      }
  }
  block(0, -0.175, -0.07, 1.36, 1.24, 1.24, shade);
  for (let n = -2; n <= 2; n++) {
    block(n * 0.245, -0.152, 0.555, 0.146, 0.73, 0.04, night);
    block(
      n * 0.245,
      -0.152,
      0.58,
      0.095,
      0.67,
      0.01,
      n % 2 ? 0xffd781 : 0xffefba,
      true,
    );
  }
  // Portico, stairs, stone lintel and clock.
  for (let n = 0; n < 8; n++)
    block(
      0,
      -0.8 + n * 0.039,
      1.48 - n * 0.083,
      1.49 - n * 0.024,
      0.05,
      0.164,
      stone,
    );
  block(0, -0.542, 0.73, 1.45, 0.102, 0.62, trim);
  for (const x of [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]) {
    part(column, x, -0.072, 0.896, 0.059, 0.86, 0.059, trim);
    for (const y of [-0.45, 0.3]) {
      block(x, y, 0.896, 0.161, 0.06, 0.16, stone);
      part(
        column,
        x,
        y + (y < 0 ? 0.05 : -0.05),
        0.896,
        0.078,
        0.044,
        0.078,
        stone,
      );
    }
  }
  for (const [y, w, h, c] of [
    [0.36, 1.54, 0.092, trim],
    [0.44, 1.52, 0.09, wall],
    [0.5, 1.63, 0.05, trim],
  ])
    block(0, y, 0.27, w, h, 1.57, c);
  part(triangle, 0, 0.51, 0.96, 1.72, 0.385, 0.14, trim);
  part(triangle, 0, 0.537, 1.101, 1.42, 0.297, 0.014, roof);
  for (const [r, z, c] of [
    [0.128, 1.13, gold],
    [0.105, 1.15, night],
    [0.083, 1.17, 0xffebbe],
  ])
    part(globe, 0, 0.664, z, r, r, 0.017, c, true);
  block(0, 0.691, 1.191, 0.014, 0.058, 0.01, night);
  block(0.022, 0.66, 1.191, 0.05, 0.014, 0.01, night);
  // Ribbed cobalt dome and lantern.
  layer(0.77, 0.55, 0.51, wall);
  for (const y of [0.582, 0.983, 1.045]) layer(y, 0.59, 0.05, trim);
  for (let n = 0; n < 22; n++) {
    const a = (n * tau) / 22,
      x = Math.sin(a),
      z = Math.cos(a);
    part(column, x * 0.559, 0.79, z * 0.559, 0.034, 0.355, 0.034, trim);
    part(
      box,
      Math.sin(a + 0.14) * 0.55,
      0.8,
      Math.cos(a + 0.14) * 0.55,
      0.07,
      0.225,
      0.03,
      0xffd286,
      true,
      a + 0.14,
    );
  }
  part(dome, 0, 1.07, 0, 0.57, 0.58, 0.57, roof);
  const rib = new T.TorusGeometry(0.573, 0.009, 5, 20, Math.PI / 2);
  for (let n = 0; n < 16; n++)
    part(rib, 0, 1.071, 0, 1, 1.03, 1, 0x8ebaff, false, (n * tau) / 16);
  layer(1.66, 0.119, 0.091, gold);
  layer(1.76, 0.068, 0.154, 0xffedc3, true);
  part(tip, 0, 1.925, 0, 0.121, 0.236, 0.121, roof);
  bulb(0, 2.05, 0, 0.036, 0xffdb99);
  // Trees, path lights and reflecting pools.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = side * (0.87 + j * 0.123),
        z = 1.305 - j * 0.184,
        h = 0.26 + ((j * 7) % 5) * 0.086;
      part(column, x, -0.74, z, 0.026, 0.17, 0.026, night);
      part(
        globe,
        x,
        -0.7 + h * 0.4,
        z,
        0.105,
        h * 0.59,
        0.105,
        j % 2 ? 0x12687b : 0x178690,
      );
      part(
        globe,
        x - 0.035,
        -0.69 + h * 0.54,
        z + 0.02,
        0.073,
        h * 0.475,
        0.074,
        0x32b4bb,
      );
    }
    for (let j = 0; j < 4; j++) {
      const x = side * 0.756,
        z = 1.52 - j * 0.212;
      part(column, x, -0.63, z, 0.013, 0.37, 0.013, night);
      bulb(x, -0.445, z, 0.041, 0xffdf9a);
    }
  }
  for (const { geo, lit, items } of batches.values()) {
    const mat = lit
      ? new T.MeshBasicMaterial()
      : new T.MeshStandardMaterial({ roughness: 0.46, metalness: 0.19 });
    const inst = new T.InstancedMesh(geo, mat, items.length);
    items.forEach(([matrix, color], n) => {
      inst.setMatrixAt(n, matrix);
      inst.setColorAt(n, color);
    });
    group.add(inst);
  }
  return group;
}
