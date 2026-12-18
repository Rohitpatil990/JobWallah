FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY pom.xml .
COPY src ./src
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && \
    curl -fsSL https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.tar.gz -o /tmp/maven.tar.gz && \
    mkdir -p /opt/maven && tar -xzf /tmp/maven.tar.gz -C /opt/maven --strip-components=1 && \
    curl -fsSL https://letsencrypt.org/certs/isrgrootx1.pem -o /tmp/isrgrootx1.pem && \
    /opt/maven/bin/mvn -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /tmp/isrgrootx1.pem /tmp/isrgrootx1.pem
RUN keytool -importcert -noprompt -trustcacerts -alias isrg-root-x1 \
    -file /tmp/isrgrootx1.pem -cacerts -storepass changeit && \
    rm /tmp/isrgrootx1.pem && \
    groupadd --system --gid 10001 jobwallah && \
    useradd --system --uid 10001 --gid jobwallah --home-dir /app jobwallah && \
    chown jobwallah:jobwallah /app
COPY --from=build /workspace/target/jobwallah-backend-1.0.0.jar app.jar
USER jobwallah
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
