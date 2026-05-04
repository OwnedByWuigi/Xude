# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

from __future__ import print_function, unicode_literals

import imp
import os
import sys


base_dir = os.path.abspath(os.path.dirname(__file__))
sys.path.append(os.path.join(base_dir, 'platform', 'python', 'mozbuild'))
from mozbuild.configure import ConfigureSandbox

# If the top-level source tree does not contain `js/` but the
# `platform/js` directory exists, assume the source layout places
# projects under `platform/` and set EXTERNAL_SOURCE_DIR so that
# project lookups (e.g. --enable-project=js) resolve correctly.
if not os.environ.get('EXTERNAL_SOURCE_DIR'):
    top_dir = base_dir
    top_js = os.path.join(top_dir, 'js')
    platform_js = os.path.join(top_dir, 'platform', 'js')
    if (not os.path.exists(top_js)) and os.path.exists(platform_js):
        os.environ.setdefault('EXTERNAL_SOURCE_DIR', 'platform')

# We can't just import config_status since configure is shadowed by this file!
f, pathname, desc = imp.find_module('configure',
                                    [os.path.join(base_dir, 'platform')])
config_status = imp.load_module('configure', f, pathname, desc).config_status

def main(argv):
    config = {}
    sandbox = ConfigureSandbox(config, os.environ, argv)
    sandbox.run(os.path.join(os.path.dirname(__file__), 'moz.configure'))

    if sandbox._help:
        return 0

    return config_status(config)

if __name__ == '__main__':
    sys.exit(main(sys.argv))
