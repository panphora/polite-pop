const escape = text => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

const trim = path => (path.length > 1 ? path.replace(/\/+$/, '') : path);

const asPath = glob => {
  const path = glob.trim().replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, '');
  return path.startsWith('/') ? path : '/' + path;
};

export function globToRegExp(glob) {
  const body = trim(asPath(glob))
    .split('**')
    .map(part => part.split('*').map(escape).join('[^/]*'))
    .join('.*');
  return new RegExp(`^${body.replace(/\/\.\*$/, '(?:/.*)?')}$`);
}

export function pageAllowed(path, { include, exclude }) {
  const hit = globs => globs.some(glob => globToRegExp(glob).test(trim(path)));
  return hit(include) && !hit(exclude);
}

export const isPhone = (win, phone) => win.innerWidth < phone.below;
