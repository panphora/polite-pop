
# main project
npm run watch
open http://127.0.0.1:8000/demo


# generate changelog HTML
npm run changelog

# generate gif (e.g. for waving hedgie)

`ffmpeg -framerate 3 -pattern_type glob -i '*.png' output.gif`

# make a new verison of Polite Pop

make a new branch (e.g. `polite-pop-v2.0.0`)

make a new directory (e.g. `polite-pop-v2.0.0`)

change the directories in `package.json`
  e.g. from `polite-pop-v1.7.0` to `polite-pop-v2.0.0`

run the watch script and save a file in "src/" so it rebuilds

copy images from previous version (e.g. `polite-pop-v1.7.0`) into new directory

do a find and replace for previous version for new version
  e.g.
    find: `polite-pop-v1.7.0`
    replace: `polite-pop-v2.0.0`
  ignore previous version directories, e.g.:
    `, -*/node_modules/*, -*/v1.0.0-beta/*, -*/v1.2.4-beta/*, -*/polite-pop-v1.5.0/*, -*/docs/NEW VERSION CREATION.txt`
  ‼️ don't update these until you're ready
    - `index.html`
    - anything in `/member`

**MAKE CHANGES TO THE CODE**

generate a new downloadable package
  `npm run downloadable-package`

update download link, e.g.:
  `/member/downloads/polite-pop-self-host-v2.0.0.zip`

update changelog with new version and new changes

update LICENSE to new version (e.g. `polite-pop-v2.0.0`)

















