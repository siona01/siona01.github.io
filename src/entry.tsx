import {createRoot} from 'react-dom/client';
import Home from './page';
import Result from './result/page';
import Switcher from './snowflake-switcher/page';

const route = location.pathname.split('/')[1];
const Page = route === 'result' ? Result : route === 'snowflake-switcher' ? Switcher : Home;
createRoot(document.getElementById('root')!).render(<Page />);
