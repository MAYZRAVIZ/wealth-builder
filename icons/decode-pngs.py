import base64, json, os
here = os.path.dirname(os.path.abspath(__file__))
for name, data in json.load(open(os.path.join(here, 'png.b64.json'))).items():
    open(os.path.join(here, name), 'wb').write(base64.b64decode(data))
print('PNG icons written')
