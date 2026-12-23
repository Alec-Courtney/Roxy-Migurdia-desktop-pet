'use strict';

const caption = new URLSearchParams(location.search);
document.body.dataset.edge = caption.get('edge');
document.querySelector('#bubble').textContent = caption.get('text');
