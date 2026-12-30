"""
Fetches the CC0 furniture (glTF, 1k) and textures of the house scene from the Poly Haven API into
models/ and tex/ beside this file. Neither folder is committed.
"""
import json,os,urllib.request as u
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def get(url):
    return u.urlopen(u.Request(url,headers={'User-Agent':'scene-builder'}),timeout=60).read()
M='mid_century_lounge_chair modern_arm_chair_01 modern_coffee_table_01 modern_wooden_cabinet drawer_cabinet wooden_display_shelves_01 steel_frame_shelves_02 side_table_01 potted_plant_01 potted_plant_02 potted_plant_04 wicker_basket_01 ceramic_vase_02 book_encyclopedia_set_01 throw_pillows_01'.split()
T='herringbone_parquet laminate_floor_02 interior_tiles large_floor_tiles_02 grey_plaster_02 white_plaster_02 oak_veneer_01 fabric_pattern_07 marble_01 concrete_floor_02 long_white_tiles wood_table_001 dirty_carpet'.split()
jobs=[]
def want(p,url):
    if not os.path.exists(p): jobs.append((p,url))
for m in M:
    try: f=json.loads(get(f'https://api.polyhaven.com/files/{m}'))['gltf']['1k']['gltf']
    except Exception as e: print('no',m,e); continue
    d=f'models/{m}/'; want(d+m+'.gltf',f['url'])
    for k,v in f['include'].items():
        assert '..' not in k; want(d+k,v['url'])
for t in T:
    try: f=json.loads(get(f'https://api.polyhaven.com/files/{t}'))
    except Exception as e: print('no',t,e); continue
    for k,n in (('Diffuse','col'),('Rough','rough'),('nor_gl','nor')):
        if k in f and '1k' in f[k]: want(f'tex/{t}_{n}.jpg',f[k]['1k']['jpg']['url'])
def one(j):
    os.makedirs(os.path.dirname(j[0]),exist_ok=True); open(j[0],'wb').write(get(j[1]))
with ThreadPoolExecutor(5) as e: list(e.map(one,jobs))
print(len(jobs))
