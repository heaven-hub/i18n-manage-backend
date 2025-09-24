#!/bin/bash
env=$1
ver=$npm_package_version
docker build -t 域名/api-i18n:$ver-SNAPSHOT .