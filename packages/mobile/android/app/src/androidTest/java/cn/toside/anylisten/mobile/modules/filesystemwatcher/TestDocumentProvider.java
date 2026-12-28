package cn.toside.anylisten.mobile.modules.filesystemwatcher;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.Bundle;
import android.provider.DocumentsContract;

public class TestDocumentProvider extends ContentProvider {
  private static final String TREE_URI = "content://cn.toside.anylisten.mobile.watcher.testprovider/tree/root";
  private long size = 4;
  private boolean present = true;
  private boolean denied = false;
  private boolean deep = false;
  private int openCursors = 0;
  private int peakCursors = 0;

  @Override public boolean onCreate() { return true; }

  @Override public synchronized Bundle call(String method, String arg, Bundle extras) {
    switch (method) {
      case "reset": size = 4; present = true; denied = false; deep = false; peakCursors = openCursors; break;
      case "change": size = 8; break;
      case "remove": present = false; break;
      case "deny": denied = true; break;
      case "allow": denied = false; break;
      case "deep": deep = true; break;
      case "stats": Bundle stats = new Bundle(); stats.putInt("peakCursors", peakCursors); return stats;
    }
    if ("change".equals(method) || "remove".equals(method) || "allow".equals(method) || "deny".equals(method)) {
      Context context = getContext();
      if (context != null) context.getContentResolver().notifyChange(Uri.parse(TREE_URI), null);
    }
    return new Bundle();
  }

  @Override public synchronized Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
    if (denied) throw new SecurityException("Document access denied");
    openCursors++;
    peakCursors = Math.max(peakCursors, openCursors);
    MatrixCursor cursor = new MatrixCursor(projection) {
      private boolean counted = true;
      @Override public void close() {
        super.close();
        synchronized (TestDocumentProvider.this) {
          if (counted) { openCursors--; counted = false; }
        }
      }
    };
    if (present) {
      MatrixCursor.RowBuilder row = cursor.newRow();
      String documentId = uri.getPathSegments().get(uri.getPathSegments().size() - 2);
      int level = documentId.equals("root") ? 0 : Integer.parseInt(documentId.substring(5));
      boolean directory = deep && level < 40;
      for (String column : projection) {
        switch (column) {
          case DocumentsContract.Document.COLUMN_DOCUMENT_ID: row.add(directory ? "node_" + (level + 1) : "song"); break;
          case DocumentsContract.Document.COLUMN_DISPLAY_NAME: row.add(directory ? "folder" : "song.mp3"); break;
          case DocumentsContract.Document.COLUMN_MIME_TYPE: row.add(directory ? DocumentsContract.Document.MIME_TYPE_DIR : "audio/mpeg"); break;
          case DocumentsContract.Document.COLUMN_LAST_MODIFIED:
          case DocumentsContract.Document.COLUMN_SIZE: row.add(size); break;
          default: row.add(null);
        }
      }
    }
    return cursor;
  }

  @Override public String getType(Uri uri) { return null; }
  @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException(); }
  @Override public int delete(Uri uri, String selection, String[] selectionArgs) { throw new UnsupportedOperationException(); }
  @Override public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) { throw new UnsupportedOperationException(); }
}
