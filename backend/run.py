"""Start the API locally:  python run.py"""
import uvicorn

import config

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=config.PORT, reload=False)
