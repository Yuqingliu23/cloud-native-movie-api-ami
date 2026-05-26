sudo apt-get install -qq -y nodejs npm unzip 


# Set up web application directory
echo "Setting up web application..."
sudo mkdir -p /opt/webapp
sudo cp -r /tmp/web-app/* /opt/webapp/
ls -la /opt/webapp

# Set permissions
sudo chown -R ubuntu:ubuntu /opt/webapp
sudo chmod -R 755 /opt/webapp

# Install dependencies
cd /opt/webapp
echo "Installing npm dependencies..."
sudo -u ubuntu npm install
ls -la



echo "Starting Download Database Files..."
wget  https://files.grouplens.org/datasets/movielens/ml-32m.zip
unzip ml-32m.zip
#head -n 201 ml-32m/links.csv > db/links.csv    
#head -n 201 ml-32m/movies.csv > db/movies.csv
#head -n 201 ml-32m/ratings.csv > db/ratings.csv 
#head -n 201 ml-32m/tags.csv > db/tags.csv
mkdir -p db
echo "Splitting files..."
ratings_header="userId,movieId,rating,timestamp"
tags_header="userId,movieId,tag,timestamp"
links_header="movieId,imdbId,tmdbId"
movies_header="movieId,title,genres"

mkdir -p db

split -l 800000 -d ml-32m/ratings.csv db/ratings.csv_
split -l 800000 -d ml-32m/tags.csv db/tags.csv_
cp ml-32m/links.csv db/
cp ml-32m/movies.csv db/

threshold=$((10 * 1024 * 1024))

if uname -a | grep -q Darwin; then
    stats="stat -f%z"
    seds="sed -i ''"
else
    stats="stat -c%s"
    seds="sed -i"
fi

for file in db/*.csv*; do
    filesize=$(eval "$stats \"$file\"")
    if ((filesize > threshold)); then
    echo "Splitting $file"
    split -l 100000 "$file" "${file}_"
    rm -vf "$file"
    fi
done

for file in db/*.csv*; do
    if ! head -n 1 "$file" | grep -q "movieId"; then
    echo "Adding header to $file"
        case "$file" in
        *ratings.csv_*) eval "$seds \"1s/^/$ratings_header\\n/\" \"$file\"" ;;
        *tags.csv_*) eval "$seds \"1s/^/$tags_header\\n/\" \"$file\"" ;;
        *links.csv*) eval "$seds \"1s/^/$links_header\\n/\" \"$file\"" ;;
        *movies.csv*) eval "$seds \"1s/^/$movies_header\\n/\" \"$file\"" ;;
    esac
    fi
done
echo "Processing completed."

export DB_HOST=$PRIVATE_IP
export DB_PORT=3306
export DB_USER=$DATABASE_USER_NAME
export DB_PASSWORD=$DB_PASSWORD
export DB_NAME=recommend1
node movies_ingest.js
