// THE KEYS ON WHICH NO BODY STANDS, over the whole list of the regulars whose tougher forms the bodies builder
// paints (ONE FILE A BODY: tests/world/bodies/tougher-painted.ts, THE MOVE). THE LIST is typed here and nowhere
// else: a body enters it when its part is laid, with a file of its own under tests/world/bodies/tougher-painted/.
// No test says that a name of this list has no such file: it is read at every landing, three columns by name (the
// list, the files, the tougher folders).
import { noBodyControlsOf } from './tougher-painted';

const REGULARS = ['body-la1-boar-raider', 'body-la1-camp-looter', 'body-la1-ogre-knight', 'body-la1-siege-sapper'] as const;

noBodyControlsOf(REGULARS);
