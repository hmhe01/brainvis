import scipy.io as scio
import pandas as pd
import numpy as np
import json

data_path="tract.mat"

data = scio.loadmat(data_path)
ans = data.get('ans')

header = ans[0][0][0]
fiber = ans[0][0][1]
print(header['n_count'])         # 纤维条数
print(header['n_scalars'])       # 属性数
print(header['n_properties'])    # 属性数

out = {}
jheader = {'n_count': int(header['n_count'][0][0][0][0]),'n_scalars':int(header['n_scalars'][0][0][0][0]),'n_properties':int(header['n_properties'][0][0][0][0])}
out['header'] = jheader
out['fiber'] = []
count = 0
step = 1 # 113 158 396 792 1585

for line in range(0, fiber[0].size, step):
#for line in range(1):
  one = {}  
  one['num_points'] = int(fiber[0][line]['num_points'][0][0][0][0])
  count += one['num_points']
  print(line,one['num_points'],count)
  one['points'] = fiber[0][line]['points'][0][0].tolist()
  one['scalars'] = fiber[0][line]['scalars'][0][0].tolist()
  one['properties'] = fiber[0][line]['properties'][0][0].tolist()
  out['fiber'].append(one)
  
#
print(len(out['fiber']))
with open('tract_s'+str(step)+'_c'+str(len(out['fiber']))+'.json', "w") as f:
  json.dump(out, f)  
  
