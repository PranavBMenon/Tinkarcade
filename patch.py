import re,json
def sub(f,a,b):
    s=open(f).read();assert a in s,(f,a);open(f,'w').write(s.replace(a,b,1))
B=json.load(open('../houses2.json'));P=json.load(open('../props2.json'))
c='src/config/town.js';s=open(c).read()
# name: (door x, door y) by district
pos=dict(library=(8,11),hall=(19,10),townhall=(31,10),missions=(43,12),workshop=(53,11),
 bakery=(8,22),cafe=(17,24),shop=(10,33),general=(19,35),arcade=(22,14),toy=(40,22),
 post=(48,23),flower=(55,21),house1=(42,33),house2=(50,32),house3=(55,37),house4=(36,39),house5=(45,40),smith=(55,46),green=(34,47),station=(10,47))
for n,(x,y) in pos.items():s,k=re.subn(rf"(  {n}: \{{ cx: )\d+, by: \d+",rf"\g<1>{x}, by: {y}",s);assert k
for n,i in dict(house1=23,house2=26,house3=22,house4=24,house5=25,general=3).items():
    x,y,x1,y1=B[i];s,k=re.subn(rf"(  {n}: \{{.*?h: )\d+, art: \[[^\]]*\]",rf"\g<1>{2*(y1-y)}, src: 'houses', art: [{x}, {y}, {x1-x}, {y1-y}]",s);assert k
open(c,'w').write(s)
sub('src/art/buildings.js',"'buildings'","cfg.src || 'buildings'") if "'buildings'" in open('src/art/buildings.js').read() else None
new=dict(table=0,haybale=1,sacks=2,cart=5,flowerpot=8,clothes=12,woodpile=13,pump=14,logs=19,arch2=26,clock=32,bunting=37,parcels=42,board=43,sled=44,skates=41,rabbit=51,fox=49,squirrel=52,garland=34)
new={('yardtable' if k=='table' else k):P[v] for k,v in new.items()}
sc='src/scenes/TownScene.js'
sub(sc,"this.load.image('people',","this.load.image('props', 'assets/environment/props.png'); this.load.image('houses', 'assets/environment/houses.png');\n    this.load.image('people',")
sub(sc,"makePeople(this);\n",f"""makePeople(this);
    for (const [k, [x0, y0, x1, y1]] of Object.entries({json.dumps(new)})) {{
      const t = this.textures.createCanvas(k, x1 - x0, y1 - y0);
      t.context.drawImage(this.textures.get('props').getSourceImage(), x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); t.refresh();
    }}
    const NEW = {json.dumps(list(new))};
""")
sub(sc,"setScale(key === 'tree' ? 2 : 1);","setScale(key === 'tree' ? 2 : NEW.includes(key) ? 2 / 3 : 1);\n      if (key === 'bunting' || key === 'garland') img.setDepth(9001);")
sub(sc,"snow(this, w, h);","this.add.rectangle(0, 0, w, h, 0x7b74c8, 0.22).setOrigin(0).setBlendMode('MULTIPLY').setDepth(8999);\n    snow(this, w, h);")
m='scripts/make-map.js';s=open(m).read()
a=s.index('disc(32, 23.5');b=s.index("for (let i = 0; i < W * H; i++) if (ground[i] > 2)")
s=s[:a]+"""disc(31, 23, 6.5); disc(28, 25, 4); disc(34, 21, 4);
wind([5, 13], [14, 12], [25, 16], [35, 13], [47, 14], [56, 13]); // community lane
wind([31, 11], [30, 18]); wind([4, 24], [13, 26], [25, 23]); wind([37, 23], [47, 25], [56, 23]); // market and toy street
wind([13, 26], [15, 37], [10, 38]); wind([4, 35], [15, 37], [23, 36]); // shop alleys
wind([31, 29], [30, 36], [25, 44], [17, 49], [10, 48]); // forest road to station
wind([37, 25], [39, 34], [46, 34], [56, 39]); wind([39, 34], [40, 42], [50, 42], [55, 47]); wind([30, 40], [37, 41], [34, 48]); // homes
rect(ground, 2, 47, 18, 2, 7);
"""+s[b:]
a=s.index("add('tree', 32, 24)");b=s.index("// street furniture and each shop's")
s=s[:a]+"""add('tree', 31, 23); solid(29, 21, 4, 2);
add('pond', 21, 44); solid(15, 39, 12, 5);
add('spawn', 31, 27);
"""+s[b:]
a=s.index("[[26,19],[38,19]");b=s.index("// fill every remaining gap")
s=s[:a]+"""const put = (t, list, w = 1) => list.forEach(([x, y]) => { if (!walls[y * W + x]) { add(t, x + .5, y + 1); solid(x - (w >> 1), y, w, 1); } });
put('lamp', [[25,19],[37,19],[25,28],[36,29],[12,15],[46,16],[9,27],[52,26],[28,38],[43,36],[14,46]]);
put('stall', [[26,29],[36,27]], 3); put('bench', [[27,18],[35,18],[28,43],[17,45]], 3);
put('clock', [[34,28]]); put('board', [[46,13],[27,27]], 2); put('yardtable', [[14,24],[20,25]], 3);
put('parcels', [[52,23],[13,34],[21,22]], 2); put('sacks', [[22,35],[5,22]]); put('cart', [[24,35],[14,19]], 2);
put('woodpile', [[46,32],[39,40],[52,40]], 3); put('clothes', [[52,35],[48,45]], 3); put('pump', [[44,44]]);
put('haybale', [[51,46]], 2); put('logs', [[30,45],[58,9]], 2); put('flowerpot', [[28,13],[34,13],[52,21]]);
put('sled', [[25,41]], 2); put('skates', [[16,44]]); put('snowman', [[35,26],[14,39],[47,35]]);
put('rabbit', [[3,30],[57,30]]); put('fox', [[4,41]], 2); put('squirrel', [[26,7]]);
add('bunting', 31, 18); add('garland', 28, 29); add('garland', 34, 30);
add('arch2', 24, 45);
[[2,2],[57,2],[3,44],[57,28],[29,40]].forEach(([x, y]) => { add('star', x + .5, y + 1); rect(used, x - 1, y - 1, 3, 3, true); });
"""+s[b:]
s=s.replace("const seen = new Set([27 * W + 32]), q","const seen = new Set([27 * W + 31]), q")
open(m,'w').write(s)
a='src/systems/ambience.js'
sub(a,"480 + Math.cos","336 + Math.cos");sub(a,"512 + Math.sin","496 + Math.sin");sub(a,"638 + Math.sin","654 + Math.sin");sub(a,"i === 2 ? 552 : 368","i === 2 ? 400 : 216")
