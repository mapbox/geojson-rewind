var rewind = require('../'),
    fs = require('fs'),
    test = require('tape');

function f(_) {
    return JSON.parse(fs.readFileSync(_, 'utf8'));
}

function fixture(t, name, title) {
    var result = rewind(f(name));
    var outputName = name.replace('.input.', '.output.');
    if (process.env.UPDATE) {
        fs.writeFileSync(outputName, JSON.stringify(result, null, 4));
    }
    var expect = f(outputName);
    t.deepEqual(result, expect, title);
}

test('rewind', function(t) {
    fixture(t, __dirname + '/fixture/featuregood.input.geojson', 'feature-good');
    fixture(t, __dirname + '/fixture/flip.input.geojson', 'flip');
    fixture(t, __dirname + '/fixture/collection.input.geojson', 'feature-collection');
    fixture(t, __dirname + '/fixture/geomcollection.input.geojson', 'geometry-collection');
    fixture(t, __dirname + '/fixture/multipolygon.input.geojson', 'multipolygon');
    fixture(t, __dirname + '/fixture/rev.input.geojson', 'rev');
    fixture(t, __dirname + '/fixture/near-zero.input.geojson', 'near-zero');
    t.end();
});

test('passthrough', function(t) {
    t.equal(rewind(null), null);
    t.end();
});

test('rewinding a collapsed ring twice preserves vertex order', function(t) {
    var ring = [[0, 0], [1, 1], [2, 2], [0, 0]];
    var polygon = {type: 'Polygon', coordinates: [ring.slice()]};
    rewind(polygon);
    t.deepEqual(polygon.coordinates[0], ring, 'zero signed area has no winding direction');
    rewind(polygon);
    t.deepEqual(polygon.coordinates[0], ring, 'a second pass leaves the same order');
    t.end();
});
