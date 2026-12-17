import "./App.css";
import { BrowserRouter as Router, Route } from "react-router-dom";

import Resume from "./components/Resume/Resume";
import { CVProvider } from "./context/CVContext";

function App() {
    return (
        <CVProvider>
            <Router>
                <div className="App">
                    <Route path="/" exact component={Resume} />
                </div>
            </Router>
        </CVProvider>
    );
}

export default App;
