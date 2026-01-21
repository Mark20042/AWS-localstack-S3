import {
  S3Client,
  DeleteBucketCommand,
  ListObjectsV2Command,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "ap-southeast-1",
  endpoint: "http://localhost:4566",
  forcePathStyle: true,
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
});

const deleteBucket = async () => {
  const bucketName = "my-test-bucket";

  try {
    //  List all objects in the bucket
    const listParams = { Bucket: bucketName };
    const list = await s3.send(new ListObjectsV2Command(listParams));

    //  If objects exist, delete them first
    if (list.Contents && list.Contents.length > 0) {
      const deleteParams = {
        Bucket: bucketName,
        Delete: { Objects: list.Contents.map((obj) => ({ Key: obj.Key })) },
      };
      await s3.send(new DeleteObjectsCommand(deleteParams));
      console.log("🗑️  All files deleted.");
    }

    //  Now delete the empty bucket
    await s3.send(new DeleteBucketCommand({ Bucket: bucketName }));
    console.log(`✅ Bucket '${bucketName}' deleted successfully!`);
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
};

deleteBucket();
