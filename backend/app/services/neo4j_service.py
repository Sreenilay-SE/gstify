from neo4j import GraphDatabase
from app.core.config import settings

class Neo4jConnection:
    def __init__(self, uri, user, pwd):
        self.__uri = uri
        self.__user = user
        self.__pwd = pwd
        self.__driver = None
        try:
            self.__driver = GraphDatabase.driver(self.__uri, auth=(self.__user, self.__pwd))
            print("Successfully connected to Neo4j")
        except Exception as e:
            print("Failed to create the driver:", e)
            
    def close(self):
        if self.__driver is not None:
            self.__driver.close()
            
    def query(self, query, parameters=None):
        assert self.__driver is not None, "Driver not initialized!"
        try:
            with self.__driver.session() as session:
                result = session.run(query, parameters)
                return [record for record in result]
        except Exception as e:
            print("Error executing query:", e)
            raise e

# Create a global instance
neo4j_conn = Neo4jConnection(settings.NEO4J_URI, settings.NEO4J_USER, settings.NEO4J_PASSWORD)

def get_db():
    return neo4j_conn
