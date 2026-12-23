#!/bin/bash
# finished pieces of a cloud render: scripts/fetch_cloud.sh RUN_ID DIR   (frames to DIR/f, calibration raws to DIR/cal; pieces already here are skipped)
R=$1; D=$2; mkdir -p $D/zip $D/f $D/cal
gh api "repos/feskasik6636gf/mikool/actions/runs/$R/artifacts?per_page=100" -q '.artifacts[]|[.name,.id]|@tsv' | sort | while read n i; do
  case $n in frames-*) o=$D/f;; cal-*) o=$D/cal;; *) continue;; esac
  [ -e $D/zip/$n.ok ] && continue
  gh api "repos/feskasik6636gf/mikool/actions/artifacts/$i/zip" > $D/zip/$n.zip && unzip -qo $D/zip/$n.zip -d $o && rm $D/zip/$n.zip && touch $D/zip/$n.ok && echo $n
done
