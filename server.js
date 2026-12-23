import "dotenv/config";
import app from "./app.js";
import { checkDbConnection } from "./configs/sqlcheck.js";


const PORT = process.env.PORT || 3005;


async function startserver(){
  try {
     await checkDbConnection();
     app.listen(PORT,()=>{
      console.log(`server is running live on http://localhost:${PORT}`);
     });
  } catch (err) {
    console.log(`server not started: ${err}`);
    process.exit(1);
  }
}
startserver();