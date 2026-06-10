import sqlparse

def validate_sql(sql_query):

    try:

        parsed = sqlparse.parse(sql_query)

        if len(parsed) == 0:
            return False

        dangerous = [
            "DROP DATABASE",
            "TRUNCATE DATABASE"
        ]

        upper_query = sql_query.upper()

        for word in dangerous:

            if word in upper_query:
                return False

        return True

    except Exception:
        return False